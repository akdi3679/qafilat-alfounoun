import * as THREE from "three";

export type Direction = "forward" | "backward" | "left" | "right";

const MIN_TILE = -8;
const MAX_TILE = 8;
const TILES_PER_ROW = MAX_TILE - MIN_TILE + 1;
const TILE = 42;
const STEP_TIME = 0.2;
const VIEW_SIZE = 300;

type TreeMeta = { tileIndex: number; height: number };
type VehicleMeta = { initialTileIndex: number; color: number; ref: THREE.Group | null };
type ForestRow = { type: "forest"; trees: TreeMeta[] };
type LaneRow = {
  type: "car" | "truck";
  direction: boolean;
  speed: number;
  vehicles: VehicleMeta[];
};
type RowMeta = ForestRow | LaneRow;

type Rect = { x: number; y: number; w: number; h: number };

function rand<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function makeTexture(w: number, h: number, rects: Rect[]): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    for (const r of rects) ctx.fillRect(r.x, r.y, r.w, r.h);
  }
  return new THREE.CanvasTexture(canvas);
}

export interface EngineCallbacks {
  onScore: (score: number) => void;
  onGameOver: (score: number, best: number) => void;
  onHop: () => void;
  onMilestone: (score: number) => void;
}

export class CrossingQuestEngine {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.OrthographicCamera;
  private player = new THREE.Group();      // container: moves on X/Y
  private chicken = new THREE.Group();     // inner: hops on Z + rotates
  private map = new THREE.Group();
  private dirLight: THREE.DirectionalLight;

  private textures: THREE.CanvasTexture[] = [];
  private carTex!: { front: THREE.CanvasTexture; back: THREE.CanvasTexture; left: THREE.CanvasTexture; right: THREE.CanvasTexture };
  private truckTex!: { front: THREE.CanvasTexture; left: THREE.CanvasTexture; right: THREE.CanvasTexture };

  private metadata: RowMeta[] = [];
  private position = { row: 0, tile: 0 };
  private queue: Direction[] = [];
  private moveClock = new THREE.Clock(false);
  private clock = new THREE.Clock();

  private playerBox = new THREE.Box3();
  private vehicleBox = new THREE.Box3();

  private running = false;
  private over = false;
  private best = 0;
  private lastMilestone = 0;
  private disposed = false;

  constructor(
    private host: HTMLElement,
    private cb: EngineCallbacks,
    private storageKey = "crossingQuestBest"
  ) {
    const canvas = document.createElement("canvas");
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.touchAction = "none";
    host.prepend(canvas);
    this.canvas = canvas;

    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene.background = new THREE.Color(0xbbe9f5);
    this.scene.fog = new THREE.Fog(0xbbe9f5, 650, 1300);

    this.buildTextures();

    // ---- camera (parented to player, exactly like the original) ----
    this.camera = new THREE.OrthographicCamera(-150, 150, 150, -150, 100, 900);
    this.camera.up.set(0, 0, 1);
    this.camera.position.set(300, -300, 300);
    this.camera.lookAt(0, 0, 0); // must run BEFORE parenting

    // ---- lights ----
    this.scene.add(new THREE.AmbientLight(0xffffff, 1.25));

    this.dirLight = new THREE.DirectionalLight();
    this.dirLight.position.set(-100, -100, 200);
    this.dirLight.up.set(0, 0, 1);
    this.dirLight.intensity = 2;
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.width = 2048;
    this.dirLight.shadow.mapSize.height = 2048;
    this.dirLight.shadow.camera.up.set(0, 0, 1);
    this.dirLight.shadow.camera.left = -400;
    this.dirLight.shadow.camera.right = 400;
    this.dirLight.shadow.camera.top = 400;
    this.dirLight.shadow.camera.bottom = -400;
    this.dirLight.shadow.camera.near = 50;
    this.dirLight.shadow.camera.far = 400;
    this.dirLight.target = this.player;

    this.buildChicken();
    this.player.add(this.chicken);
    this.player.add(this.dirLight);
    this.player.add(this.camera);

    this.scene.add(this.player);
    this.scene.add(this.map);

    this.best = this.readBest();
    this.resize();
    this.restart();
  }

  // ---------------------------------------------------------------- textures
  private buildTextures() {
    this.carTex = {
      back: makeTexture(40, 80, [{ x: 0, y: 10, w: 30, h: 60 }]),
      front: makeTexture(40, 80, [{ x: 10, y: 10, w: 30, h: 60 }]),
      right: makeTexture(110, 40, [{ x: 10, y: 0, w: 50, h: 30 }, { x: 70, y: 0, w: 30, h: 30 }]),
      left: makeTexture(110, 40, [{ x: 10, y: 10, w: 50, h: 30 }, { x: 70, y: 10, w: 30, h: 30 }]),
    };
    this.truckTex = {
      front: makeTexture(30, 30, [{ x: 5, y: 0, w: 10, h: 30 }]),
      right: makeTexture(25, 30, [{ x: 15, y: 5, w: 10, h: 10 }]),
      left: makeTexture(25, 30, [{ x: 15, y: 15, w: 10, h: 10 }]),
    };
    this.textures = [...Object.values(this.carTex), ...Object.values(this.truckTex)];
  }

  // ---------------------------------------------------------------- builders
  private buildChicken() {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(15, 15, 20),
      new THREE.MeshLambertMaterial({ color: "white", flatShading: true })
    );
    body.position.z = 10;
    body.castShadow = true;
    body.receiveShadow = true;
    this.chicken.add(body);

    const beak = new THREE.Mesh(
      new THREE.BoxGeometry(10, 7, 6),
      new THREE.MeshLambertMaterial({ color: 0xffb22c })
    );
    beak.position.set(0, 11, 14);
    this.chicken.add(beak);

    for (const x of [-5, 5]) {
      const eye = new THREE.Mesh(
        new THREE.BoxGeometry(3.5, 2, 4),
        new THREE.MeshLambertMaterial({ color: 0x172b3c })
      );
      eye.position.set(x, 8.5, 19);
      this.chicken.add(eye);
    }

    const comb = new THREE.Mesh(
      new THREE.BoxGeometry(7, 8, 7),
      new THREE.MeshLambertMaterial({ color: 0xf35b6f })
    );
    comb.position.set(0, -2, 23);
    this.chicken.add(comb);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(2, 4, 2),
      new THREE.MeshLambertMaterial({ color: 0xf0619a, flatShading: true })
    );
    cap.position.z = 21;
    cap.castShadow = true;
    this.chicken.add(cap);
  }

  private wheel(x: number) {
    const w = new THREE.Mesh(
      new THREE.BoxGeometry(12, 33, 12),
      new THREE.MeshLambertMaterial({ color: 0x333333, flatShading: true })
    );
    w.position.set(x, 0, 6);
    return w;
  }

  private grass(rowIndex: number) {
    const g = new THREE.Group();
    g.position.y = rowIndex * TILE;
    const section = (color: number) =>
      new THREE.Mesh(
        new THREE.BoxGeometry(TILES_PER_ROW * TILE, TILE, 3),
        new THREE.MeshLambertMaterial({ color })
      );
    const middle = section(0xbaf455);
    middle.receiveShadow = true;
    g.add(middle);
    const left = section(0x99c846);
    left.position.x = -TILES_PER_ROW * TILE;
    g.add(left);
    const right = section(0x99c846);
    right.position.x = TILES_PER_ROW * TILE;
    g.add(right);
    return g;
  }

  private road(rowIndex: number) {
    const g = new THREE.Group();
    g.position.y = rowIndex * TILE;
    const section = (color: number) =>
      new THREE.Mesh(
        new THREE.PlaneGeometry(TILES_PER_ROW * TILE, TILE),
        new THREE.MeshLambertMaterial({ color })
      );
    const middle = section(0x454a59);
    middle.receiveShadow = true;
    g.add(middle);

    const marking = new THREE.MeshLambertMaterial({ color: 0xffe7a3 });
    for (let x = (-TILES_PER_ROW * TILE) / 2 + 18; x < (TILES_PER_ROW * TILE) / 2; x += 80) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(28, 2.5), marking);
      dash.position.set(x, 0, 0.11);
      g.add(dash);
    }
    const left = section(0x393d49);
    left.position.x = -TILES_PER_ROW * TILE;
    g.add(left);
    const right = section(0x393d49);
    right.position.x = TILES_PER_ROW * TILE;
    g.add(right);
    return g;
  }

  private tree(tileIndex: number, height: number) {
    const g = new THREE.Group();
    g.position.x = tileIndex * TILE;
    const trunk = new THREE.Mesh(
      new THREE.BoxGeometry(15, 15, 20),
      new THREE.MeshLambertMaterial({ color: 0x4d2926, flatShading: true })
    );
    trunk.position.z = 10;
    g.add(trunk);
    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(30, 30, height),
      new THREE.MeshLambertMaterial({
        color: rand([0x65ae49, 0x4d9a61, 0x8aca48]),
        flatShading: true,
      })
    );
    crown.position.z = height / 2 + 20;
    crown.castShadow = true;
    crown.receiveShadow = true;
    g.add(crown);
    const top = new THREE.Mesh(
      new THREE.BoxGeometry(23, 23, 9),
      new THREE.MeshLambertMaterial({ color: 0x9cdb6c })
    );
    top.position.z = height + 19;
    top.castShadow = true;
    g.add(top);
    return g;
  }

  private car(initialTileIndex: number, direction: boolean, color: number) {
    const g = new THREE.Group();
    g.position.x = initialTileIndex * TILE;
    if (!direction) g.rotation.z = Math.PI;

    const main = new THREE.Mesh(
      new THREE.BoxGeometry(60, 30, 15),
      new THREE.MeshLambertMaterial({ color, flatShading: true })
    );
    main.position.z = 12;
    main.castShadow = true;
    main.receiveShadow = true;
    g.add(main);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(33, 24, 12), [
      new THREE.MeshPhongMaterial({ color: 0xcccccc, flatShading: true, map: this.carTex.back }),
      new THREE.MeshPhongMaterial({ color: 0xcccccc, flatShading: true, map: this.carTex.front }),
      new THREE.MeshPhongMaterial({ color: 0xcccccc, flatShading: true, map: this.carTex.right }),
      new THREE.MeshPhongMaterial({ color: 0xcccccc, flatShading: true, map: this.carTex.left }),
      new THREE.MeshPhongMaterial({ color: 0xcccccc, flatShading: true }),
      new THREE.MeshPhongMaterial({ color: 0xcccccc, flatShading: true }),
    ]);
    cabin.position.set(-6, 0, 25.5);
    cabin.castShadow = true;
    cabin.receiveShadow = true;
    g.add(cabin);

    g.add(this.wheel(18));
    g.add(this.wheel(-18));
    return g;
  }

  private truck(initialTileIndex: number, direction: boolean, color: number) {
    const g = new THREE.Group();
    g.position.x = initialTileIndex * TILE;
    if (!direction) g.rotation.z = Math.PI;

    const cargo = new THREE.Mesh(
      new THREE.BoxGeometry(70, 35, 35),
      new THREE.MeshLambertMaterial({ color: 0xb4c6fc, flatShading: true })
    );
    cargo.position.set(-15, 0, 25);
    cargo.castShadow = true;
    cargo.receiveShadow = true;
    g.add(cargo);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), [
      new THREE.MeshLambertMaterial({ color, flatShading: true, map: this.truckTex.front }),
      new THREE.MeshLambertMaterial({ color, flatShading: true }),
      new THREE.MeshLambertMaterial({ color, flatShading: true, map: this.truckTex.left }),
      new THREE.MeshLambertMaterial({ color, flatShading: true, map: this.truckTex.right }),
      new THREE.MeshPhongMaterial({ color, flatShading: true }),
      new THREE.MeshPhongMaterial({ color, flatShading: true }),
    ]);
    cabin.position.set(35, 0, 20);
    cabin.castShadow = true;
    cabin.receiveShadow = true;
    g.add(cabin);

    g.add(this.wheel(37));
    g.add(this.wheel(5));
    g.add(this.wheel(-35));
    return g;
  }

  // ---------------------------------------------------------------- rows
  private generateRow(): RowMeta {
    const type = rand(["car", "truck", "forest", "forest"] as const);

    if (type === "forest") {
      const occupied = new Set<number>();
      const trees: TreeMeta[] = [];
      for (let i = 0; i < 4; i += 1) {
        let tileIndex = 0;
        do {
          tileIndex = THREE.MathUtils.randInt(MIN_TILE, MAX_TILE);
        } while (occupied.has(tileIndex));
        occupied.add(tileIndex);
        trees.push({ tileIndex, height: rand([20, 45, 60]) });
      }
      return { type: "forest", trees };
    }

    const isCar = type === "car";
    const count = isCar ? 3 : 2;
    const pad = isCar ? 1 : 2;
    const occupied = new Set<number>();
    const vehicles: VehicleMeta[] = [];

    for (let i = 0; i < count; i += 1) {
      let idx = 0;
      do {
        idx = THREE.MathUtils.randInt(MIN_TILE, MAX_TILE);
      } while (occupied.has(idx));
      for (let k = -pad; k <= pad; k += 1) occupied.add(idx + k);
      vehicles.push({
        initialTileIndex: idx,
        color: rand([0xa52523, 0xbdb638, 0x78b14b]),
        ref: null,
      });
    }

    return {
      type,
      direction: rand([true, false]),
      speed: rand([90, 118, 146]),
      vehicles,
    };
  }

  private addRows() {
    const startIndex = this.metadata.length;
    const fresh: RowMeta[] = [];
    for (let i = 0; i < 20; i += 1) fresh.push(this.generateRow());
    this.metadata.push(...fresh);

    fresh.forEach((row, index) => {
      // FIX: index was missing before — every row collapsed onto the same Y
      const rowIndex = startIndex + index + 1;

      if (row.type === "forest") {
        const g = this.grass(rowIndex);
        for (const t of row.trees) g.add(this.tree(t.tileIndex, t.height));
        this.map.add(g);
        return;
      }

      const g = this.road(rowIndex);
      for (const v of row.vehicles) {
        const mesh =
          row.type === "car"
            ? this.car(v.initialTileIndex, row.direction, v.color)
            : this.truck(v.initialTileIndex, row.direction, v.color);
        v.ref = mesh;
        g.add(mesh);
      }
      this.map.add(g);
    });
  }

  private clearMap() {
    this.map.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry?.dispose();
      const mat = mesh.material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else mat?.dispose();
    });
    this.map.clear();
    this.metadata = [];
  }

  // ---------------------------------------------------------------- movement
  private finalPosition(moves: Direction[]) {
    return moves.reduce(
      (p, d) => {
        if (d === "forward") return { row: p.row + 1, tile: p.tile };
        if (d === "backward") return { row: p.row - 1, tile: p.tile };
        if (d === "left") return { row: p.row, tile: p.tile - 1 };
        return { row: p.row, tile: p.tile + 1 };
      },
      { row: this.position.row, tile: this.position.tile }
    );
  }

  private isValid(moves: Direction[]) {
    const end = this.finalPosition(moves);
    if (end.row === -1 || end.tile === MIN_TILE - 1 || end.tile === MAX_TILE + 1) return false;
    const row = this.metadata[end.row - 1];
    if (row && row.type === "forest" && row.trees.some((t) => t.tileIndex === end.tile)) return false;
    return true;
  }

  move(direction: Direction) {
    if (this.over || !this.running) return;
    if (this.queue.length >= 3) return;
    if (!this.isValid([...this.queue, direction])) return;
    this.queue.push(direction);
    this.cb.onHop();
  }

  private stepCompleted() {
    const d = this.queue.shift();
    if (!d) return;
    if (d === "forward") this.position.row += 1;
    if (d === "backward") this.position.row -= 1;
    if (d === "left") this.position.tile -= 1;
    if (d === "right") this.position.tile += 1;

    if (this.position.row > this.metadata.length - 10) this.addRows();

    if (this.position.row > this.best) {
      this.best = this.position.row;
      this.cb.onScore(this.best);
      if (this.best > 0 && this.best % 10 === 0 && this.best !== this.lastMilestone) {
        this.lastMilestone = this.best;
        this.cb.onMilestone(this.best);
      }
    }
  }

  // ---------------------------------------------------------------- loop
  private animatePlayer() {
    if (!this.queue.length) return;
    if (!this.moveClock.running) this.moveClock.start();

    const progress = Math.min(1, this.moveClock.getElapsedTime() / STEP_TIME);
    const startX = this.position.tile * TILE;
    const startY = this.position.row * TILE;
    let endX = startX;
    let endY = startY;
    const d = this.queue[0];
    if (d === "left") endX -= TILE;
    if (d === "right") endX += TILE;
    if (d === "forward") endY += TILE;
    if (d === "backward") endY -= TILE;

    this.player.position.x = THREE.MathUtils.lerp(startX, endX, progress);
    this.player.position.y = THREE.MathUtils.lerp(startY, endY, progress);
    this.chicken.position.z = Math.sin(progress * Math.PI) * 8;

    let target = 0;
    if (d === "left") target = Math.PI / 2;
    if (d === "right") target = -Math.PI / 2;
    if (d === "backward") target = Math.PI;
    this.chicken.rotation.z = THREE.MathUtils.lerp(this.chicken.rotation.z, target, progress);

    if (progress >= 1) {
      this.stepCompleted();
      this.moveClock.stop();
    }
  }

  private animateVehicles(delta: number) {
    const begin = (MIN_TILE - 2) * TILE;
    const end = (MAX_TILE + 2) * TILE;
    for (const row of this.metadata) {
      if (row.type === "forest") continue;
      for (const v of row.vehicles) {
        const ref = v.ref;
        if (!ref) continue;
        ref.position.x = row.direction
          ? ref.position.x > end ? begin : ref.position.x + row.speed * delta
          : ref.position.x < begin ? end : ref.position.x - row.speed * delta;
      }
    }
  }

  private hitTest() {
    const center = this.player.position.y / TILE;
    const from = Math.max(1, Math.floor(center) - 1);
    const to = Math.ceil(center) + 1;
    for (let n = from; n <= to; n += 1) {
      const row = this.metadata[n - 1];
      if (!row || row.type === "forest") continue;
      this.playerBox.setFromObject(this.player);
      for (const v of row.vehicles) {
        if (!v.ref) continue;
        this.vehicleBox.setFromObject(v.ref);
        if (this.playerBox.intersectsBox(this.vehicleBox)) {
          this.endGame();
          return;
        }
      }
    }
  }

  private endGame() {
    this.over = true;
    this.queue = [];
    this.moveClock.stop();
    const stored = this.readBest();
    const high = Math.max(this.best, stored);
    try {
      localStorage.setItem(this.storageKey, String(high));
    } catch {
      /* storage blocked */
    }
    this.stop();
    this.renderOnce();
    this.cb.onGameOver(this.best, high);
  }

  private tick = () => {
    const delta = Math.min(this.clock.getDelta(), 0.05);
    this.animateVehicles(delta);
    this.animatePlayer();
    this.hitTest();
    this.renderer.render(this.scene, this.camera);
  };

  // ---------------------------------------------------------------- public
  start() {
    if (this.disposed || this.running || this.over) return;
    this.running = true;
    this.clock.getDelta(); // flush idle time
    this.renderer.setAnimationLoop(this.tick);
  }

  stop() {
    this.running = false;
    this.moveClock.stop();
    this.renderer.setAnimationLoop(null); // truly zero GPU/CPU work
  }

  renderOnce() {
    if (this.disposed) return;
    this.renderer.render(this.scene, this.camera);
  }

  restart() {
    this.stop();
    this.over = false;
    this.best = 0;
    this.lastMilestone = 0;
    this.queue = [];
    this.position = { row: 0, tile: 0 };
    this.player.position.set(0, 0, 0);
    this.chicken.position.set(0, 0, 0);
    this.chicken.rotation.z = 0;
    this.clearMap();
    for (let r = 0; r > -10; r -= 1) this.map.add(this.grass(r));
    this.addRows();
    this.cb.onScore(0);
    this.renderOnce();
  }

  resize() {
    if (this.disposed) return;
    const w = this.host.clientWidth || 1;
    const h = this.host.clientHeight || 1;
    const ratio = w / h;
    const width = ratio < 1 ? VIEW_SIZE : VIEW_SIZE * ratio;
    const height = ratio < 1 ? VIEW_SIZE / ratio : VIEW_SIZE;
    this.camera.left = -width / 2;
    this.camera.right = width / 2;
    this.camera.top = height / 2;
    this.camera.bottom = -height / 2;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.renderOnce();
  }

  readBest(): number {
    try {
      return Number(localStorage.getItem(this.storageKey) || 0) || 0;
    } catch {
      return 0;
    }
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.stop();
    this.clearMap();
    this.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry?.dispose();
      const mat = mesh.material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else mat?.dispose();
    });
    for (const t of this.textures) t.dispose();
    this.dirLight.shadow.map?.dispose();
    this.scene.clear();
        this.renderer.dispose();
    this.canvas.remove();
  }
}