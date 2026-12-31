import { vi } from 'vitest';

export function createGraphicsMock() {
    const g = {
        fillStyle: vi.fn(),
        fillRect: vi.fn(),
        fillCircle: vi.fn(),
        fillEllipse: vi.fn(),
        fillTriangle: vi.fn(),
        fillRoundedRect: vi.fn(),
        fillPoints: vi.fn(),
        generateTexture: vi.fn(),
        destroy: vi.fn(),
        clear: vi.fn(),
        setY: vi.fn(),
        lineStyle: vi.fn(),
        lineBetween: vi.fn(),
        strokeRect: vi.fn(),
        strokeRoundedRect: vi.fn(),
        strokeCircle: vi.fn(),
        setDepth: vi.fn(),
        setAlpha: vi.fn(),
        setVisible: vi.fn().mockReturnThis(),
        setPosition: vi.fn().mockReturnThis(),
        x: 0,
        y: 0,
    };
    for (const fn of Object.values(g)) {
        if (typeof fn === 'function' && fn.mockReturnValue) {
            fn.mockReturnValue(g);
        }
    }
    return g;
}

export function createTextureStore() {
    const textures = new Map();
    const store = {
        exists: (key) => textures.has(key),
        remove: (key) => textures.delete(key),
        get: (key) => {
            if (!textures.has(key)) {
                textures.set(key, {
                    add: vi.fn(),
                    source: [{ width: 64, height: 500 }],
                });
            }
            return textures.get(key);
        },
        _register: (key, w = 64, h = 500) => {
            textures.set(key, {
                add: vi.fn(),
                source: [{ width: w, height: h }],
            });
        },
        createCanvas: vi.fn((key, w, h) => {
            store._register(key, w, h);
            const context = { clearRect: vi.fn(), fillRect: vi.fn(), fillStyle: '' };
            return { context, getContext: () => context, refresh: vi.fn() };
        }),
    };
    return store;
}

export function createTextureScene() {
    const graphics = createGraphicsMock();
    const textures = createTextureStore();
    graphics.generateTexture = vi.fn((key) => {
        textures._register(key);
    });
    return {
        make: { graphics: vi.fn(() => graphics) },
        textures,
        _graphics: graphics,
    };
}

export function createSpriteMock() {
    return {
        x: 0,
        y: 0,
        setDisplaySize: vi.fn().mockReturnThis(),
        setDepth: vi.fn().mockReturnThis(),
        setOrigin: vi.fn().mockReturnThis(),
        setAlpha: vi.fn().mockReturnThis(),
        setPosition: vi.fn().mockReturnThis(),
        setRotation: vi.fn().mockReturnThis(),
        setVisible: vi.fn().mockReturnThis(),
        setActive: vi.fn().mockReturnThis(),
        setScale: vi.fn().mockReturnThis(),
        setTint: vi.fn().mockReturnThis(),
        setTexture: vi.fn().mockReturnThis(),
        destroy: vi.fn(),
        tilePositionX: 0,
    };
}

export function createInteractable() {
    const obj = {
        visible: true,
        alpha: 1,
        depth: 0,
        y: 0,
        setDepth: vi.fn(function (d) {
            this.depth = d;
            return this;
        }),
        setInteractive: vi.fn(),
        on: vi.fn(),
        destroy: vi.fn(),
        setOrigin: vi.fn(),
        setText: vi.fn(),
        setColor: vi.fn(),
        setFontSize: vi.fn().mockReturnThis(),
        setStyle: vi.fn().mockReturnThis(),
        setX: vi.fn().mockReturnThis(),
        setVisible: vi.fn(function (v) {
            this.visible = v;
            return this;
        }),
        setY: vi.fn(function (y) {
            this.y = y;
            return this;
        }),
        setAlpha: vi.fn(function (a) {
            this.alpha = a;
            return this;
        }),
        setScale: vi.fn().mockReturnThis(),
        setFillStyle: vi.fn().mockReturnThis(),
        setStrokeStyle: vi.fn().mockReturnThis(),
        disableInteractive: vi.fn().mockReturnThis(),
        add: vi.fn().mockReturnThis(),
    };
    return obj;
}

export function createContainerMock() {
    const container = createInteractable();
    container.list = [];
    container.add = vi.fn(function (...children) {
        for (const child of children.flat()) {
            container.list.push(child);
        }
        return container;
    });
    container.addAt = vi.fn(function (child, index) {
        container.list.splice(index, 0, child);
        return container;
    });
    container.setVisible = vi.fn(function (v) {
        container.visible = v;
        for (const child of container.list) {
            child.setVisible?.(v);
        }
        return container;
    });
    return container;
}

export function createBaseScene(overrides = {}) {
    const sprite = createSpriteMock();
    const delayedCalls = [];
    const makeInteractable = () => createInteractable();
    return {
        add: {
            sprite: vi.fn(() => sprite),
            image: vi.fn(() => createSpriteMock()),
            rectangle: vi.fn(makeInteractable),
            text: vi.fn(makeInteractable),
            graphics: vi.fn(() => createGraphicsMock()),
            tileSprite: vi.fn(() => sprite),
            container: vi.fn(() => createContainerMock()),
        },
        make: {
            graphics: vi.fn(() => createGraphicsMock()),
            text: vi.fn(() => ({ width: 100, destroy: vi.fn() })),
        },
        input: {
            keyboard: { on: vi.fn(), once: vi.fn() },
            on: vi.fn(),
            once: vi.fn(),
            hitTestPointer: vi.fn(() => []),
        },
        cameras: { main: { shake: vi.fn() } },
        time: {
            timeScale: 1,
            now: 0,
            delayedCall: vi.fn((_ms, cb) => {
                delayedCalls.push(cb);
                return { remove: vi.fn() };
            }),
        },
        tweens: { add: vi.fn() },
        anims: { create: vi.fn() },
        events: { once: vi.fn() },
        game: { loop: { delta: 16.67, actualFps: 60 } },
        textures: createTextureStore(),
        _sprite: sprite,
        _delayedCalls: delayedCalls,
        ...overrides,
    };
}
