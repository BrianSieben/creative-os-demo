import { Project, Scene, Shot, Asset, AssetCategory, AssetVersion } from "@/types";

const CATEGORIES: AssetCategory[] = ["character", "scene", "prop", "costume"];
const VERSIONS: AssetVersion[] = ["master", "proxy", "clean", "subtitle", "graded"];

// ============================================================
// Mock 项目数据 — 3 个影视项目
// ============================================================
export const mockProjects: Project[] = [
  {
    id: "proj-001",
    name: "《深海回响》",
    description: "科幻悬疑短片，讲述深海探测队发现不明信号的故事",
    coverUrl: "https://picsum.photos/seed/deepsea/800/450",
    createdAt: "2026-03-15",
  },
  {
    id: "proj-002",
    name: "《长安十二味》",
    description: "美食纪录片，以十二道长安风味串起古城记忆",
    coverUrl: "https://picsum.photos/seed/changan/800/450",
    createdAt: "2026-04-02",
  },
  {
    id: "proj-003",
    name: "《边界》",
    description: "实验短片，探索城市与自然的视觉边界",
    coverUrl: "https://picsum.photos/seed/boundary/800/450",
    createdAt: "2026-05-10",
  },
];

// ============================================================
// Mock 场景/镜头/素材数据
// ============================================================
export const mockScenes: Scene[] = [
  // ---------- 《深海回响》(proj-001) ----------
  {
    id: "scene-001",
    projectId: "proj-001",
    name: "第 3 场 — 控制室·夜",
    template: "控制室内，船员们紧张地监控着声呐设备",
    sortOrder: 1,
    shots: [
      {
        id: "shot-001",
        sceneId: "scene-001",
        name: "3-1 广角·全景",
        shotTemplate: "固定机位，广角 24mm，控制室全体船员入画，警报红光闪烁",
        sortOrder: 1,
        assets: generateAssets("shot-001", 4, 2),
      },
      {
        id: "shot-002",
        sceneId: "scene-001",
        name: "3-2 中景·队长",
        shotTemplate: "50mm，队长面部特写，警报红光在脸上闪烁",
        sortOrder: 2,
        assets: generateAssets("shot-002", 3, 2),
      },
      {
        id: "shot-003",
        sceneId: "scene-001",
        name: "3-3 特写·声呐屏",
        shotTemplate: "微距，声呐屏幕上不明信号脉冲跳动",
        sortOrder: 3,
        assets: generateAssets("shot-003", 5, 1),
      },
      {
        id: "shot-004",
        sceneId: "scene-001",
        name: "3-4 过肩·副队长",
        shotTemplate: "85mm 过肩镜头，副队长盯着屏幕，手指在键盘上飞速敲击",
        sortOrder: 4,
        assets: generateAssets("shot-004", 2, 3),
      },
    ],
  },
  {
    id: "scene-002",
    projectId: "proj-001",
    name: "第 7 场 — 深海·日",
    template: "深海之下，潜水器探测到异常信号源",
    sortOrder: 2,
    shots: [
      {
        id: "shot-005",
        sceneId: "scene-002",
        name: "7-1 水下广角",
        shotTemplate: "潜水器从画面右侧入画，两束探照灯光扫过海底岩石",
        sortOrder: 1,
        assets: generateAssets("shot-005", 6, 2),
      },
      {
        id: "shot-006",
        sceneId: "scene-002",
        name: "7-2 主观镜头",
        shotTemplate: "舱内 POV，窗外巨大黑影缓缓掠过，遮住所有光线",
        sortOrder: 2,
        assets: generateAssets("shot-006", 3, 3),
      },
      {
        id: "shot-007",
        sceneId: "scene-002",
        name: "7-3 特写·深度计",
        shotTemplate: "镜头推向深度计，指针从 3000m 急速下坠至 8000m",
        sortOrder: 3,
        assets: generateAssets("shot-007", 2, 1),
      },
    ],
  },
  {
    id: "scene-003",
    projectId: "proj-001",
    name: "第 12 场 — 遗迹·夜",
    template: "潜水器灯光照亮了海底的未知结构体",
    sortOrder: 3,
    shots: [
      {
        id: "shot-008",
        sceneId: "scene-003",
        name: "12-1 大全景",
        shotTemplate: "16mm 超广角，潜水器在巨大遗迹前如米粒般渺小",
        sortOrder: 1,
        assets: generateAssets("shot-008", 4, 2),
      },
      {
        id: "shot-009",
        sceneId: "scene-003",
        name: "12-2 推进·符文",
        shotTemplate: "稳定器推进，镜头沿遗迹表面移动，古老的发光符文逐渐清晰",
        sortOrder: 2,
        assets: generateAssets("shot-009", 5, 1),
      },
    ],
  },
  // ---------- 《长安十二味》(proj-002) ----------
  {
    id: "scene-004",
    projectId: "proj-002",
    name: "第 1 场 — 回民街·晨",
    template: "清晨的回民街，炊烟和蒸汽交织",
    sortOrder: 1,
    shots: [
      {
        id: "shot-010",
        sceneId: "scene-004",
        name: "1-1 航拍·街景",
        shotTemplate: "无人机从高空缓缓下降，回民街的青砖灰瓦在晨光中苏醒",
        sortOrder: 1,
        assets: generateAssets("shot-010", 3, 2),
      },
      {
        id: "shot-011",
        sceneId: "scene-004",
        name: "1-2 特写·胡辣汤",
        shotTemplate: "镜头紧贴大锅，浓稠的胡辣汤翻滚冒泡，热气蒸腾",
        sortOrder: 2,
        assets: generateAssets("shot-011", 5, 0),
      },
      {
        id: "shot-012",
        sceneId: "scene-004",
        name: "1-3 跟拍·老师傅",
        shotTemplate: "手持跟拍，老师傅揉面、拉面、下锅，动作连贯如舞",
        sortOrder: 3,
        assets: generateAssets("shot-012", 4, 3),
      },
    ],
  },
  {
    id: "scene-005",
    projectId: "proj-002",
    name: "第 4 场 — 古城墙·黄昏",
    template: "夕阳西下，城墙上架起了露天厨房",
    sortOrder: 2,
    shots: [
      {
        id: "shot-013",
        sceneId: "scene-005",
        name: "4-1 延时·日落",
        shotTemplate: "延时摄影，太阳从城墙垛口缓缓沉入地平线，天光由橙变紫",
        sortOrder: 1,
        assets: generateAssets("shot-013", 2, 1),
      },
      {
        id: "shot-014",
        sceneId: "scene-005",
        name: "4-2 群像·晚餐",
        shotTemplate: "中景，一桌人在城墙上围坐，铜锅涮肉热气氤氲",
        sortOrder: 2,
        assets: generateAssets("shot-014", 4, 2),
      },
      {
        id: "shot-015",
        sceneId: "scene-005",
        name: "4-3 慢镜·筷子",
        shotTemplate: "120fps 慢镜，一双筷子夹起一片羊肉，油脂在夕阳下晶莹剔透",
        sortOrder: 3,
        assets: generateAssets("shot-015", 3, 1),
      },
    ],
  },
  // ---------- 《边界》(proj-003) ----------
  {
    id: "scene-006",
    projectId: "proj-003",
    name: "第 2 场 — 高架桥·阴",
    template: "阴天的城市高架，车流与飞鸟",
    sortOrder: 1,
    shots: [
      {
        id: "shot-016",
        sceneId: "scene-006",
        name: "2-1 俯拍·车流",
        shotTemplate: "俯角拍摄，高架桥上红色尾灯连成一条发光的河",
        sortOrder: 1,
        assets: generateAssets("shot-016", 4, 2),
      },
      {
        id: "shot-017",
        sceneId: "scene-006",
        name: "2-2 剪影·飞鸟",
        shotTemplate: "逆光剪影，一群飞鸟掠过灰白天空，与远处的摩天楼群形成对比",
        sortOrder: 2,
        assets: generateAssets("shot-017", 3, 1),
      },
      {
        id: "shot-018",
        sceneId: "scene-006",
        name: "2-3 倒影·水洼",
        shotTemplate: "贴近地面的低角度，水洼中倒映着高架桥和天空",
        sortOrder: 3,
        assets: generateAssets("shot-018", 2, 0),
      },
    ],
  },
  {
    id: "scene-007",
    projectId: "proj-003",
    name: "第 5 场 — 湿地·雾",
    template: "晨雾中的城市湿地公园，自然与城市的交界",
    sortOrder: 2,
    shots: [
      {
        id: "shot-019",
        sceneId: "scene-007",
        name: "5-1 大景·雾中",
        shotTemplate: "宽画幅，雾中芦苇荡如海，远处城市天际线若隐若现",
        sortOrder: 1,
        assets: generateAssets("shot-019", 5, 2),
      },
      {
        id: "shot-020",
        sceneId: "scene-007",
        name: "5-2 微距·露珠",
        shotTemplate: "100mm 微距，一片苇叶上的露珠，倒映着整个城市",
        sortOrder: 2,
        assets: generateAssets("shot-020", 3, 1),
      },
    ],
  },
  {
    id: "scene-008",
    projectId: "proj-003",
    name: "第 8 场 — 天台·夜",
    template: "深夜的废弃天台，独自一人",
    sortOrder: 3,
    shots: [
      {
        id: "shot-021",
        sceneId: "scene-008",
        name: "8-1 背身·眺望",
        shotTemplate: "中景背身，主角站在天台边缘，面前是无尽的城市灯火",
        sortOrder: 1,
        assets: generateAssets("shot-021", 3, 3),
      },
      {
        id: "shot-022",
        sceneId: "scene-008",
        name: "8-2 旋转·星空",
        shotTemplate: "向上摇镜，城市光污染渐渐散去，满天繁星露出真容",
        sortOrder: 2,
        assets: generateAssets("shot-022", 2, 1),
      },
    ],
  },
];

// ============================================================
// 素材生成器
// ============================================================
function generateAssets(shotId: string, imageCount: number, videoCount: number): Asset[] {
  const assets: Asset[] = [];
  const uploaders = ["张三", "李四", "王五", "赵六"];
  const seedBase = shotId.replace("shot-", "");

  /** 生成伪 xxHash-64（16 位 hex） */
  const fakeHash = (seed: string): string => {
    let h = 0;
    for (let i = 0; i < seed.length; i++) {
      h = ((h << 5) - h + seed.charCodeAt(i)) | 0;
    }
    return Math.abs(h).toString(16).padStart(16, "0").slice(0, 16);
  };

  /** 根据 index + type 分配版本标签 */
  const pickVersion = (idx: number): AssetVersion => {
    // 大部分素材是 master，少量分散其他版本
    const r = (idx * 7) % 100;
    if (r < 50) return "master";
    if (r < 70) return "proxy";
    if (r < 80) return "clean";
    if (r < 90) return "subtitle";
    return "graded";
  };

  for (let i = 0; i < imageCount; i++) {
    const idx = (i + 1).toString().padStart(2, "0");
    const seed = `${seedBase}_img_${idx}`;
    assets.push({
      id: `${shotId}-img-${idx}`,
      shotId,
      type: "image",
      assetStatus: "normal",
      category: CATEGORIES[i % CATEGORIES.length],
      version: pickVersion(i),
      checksum: fakeHash(seed),
      url: `https://picsum.photos/seed/${seed}/1200/800`,
      thumbnailUrl: `https://picsum.photos/seed/${seed}/400/300`,
      fileName: `A7R5_${shotId}_IMG${idx}.ARW`,
      uploadedBy: uploaders[Math.floor(Math.random() * uploaders.length)],
      createdAt: `2026-05-${(10 + Math.floor(Math.random() * 15)).toString().padStart(2, "0")}`,
    });
  }

  for (let i = 0; i < videoCount; i++) {
    const idx = (i + 1).toString().padStart(2, "0");
    const seed = `${seedBase}_vid_${idx}`;
    const totalIdx = imageCount + i;
    const takeNum = i + 1;
    const durations = ["00:32", "00:45", "01:15", "00:28", "02:05", "00:52"];
    assets.push({
      id: `${shotId}-vid-${idx}`,
      shotId,
      type: "video",
      assetStatus: "normal",
      category: CATEGORIES[totalIdx % CATEGORIES.length],
      version: pickVersion(totalIdx),
      checksum: fakeHash(seed),
      url: "https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4",
      thumbnailUrl: `https://picsum.photos/seed/${seed}/400/225`,
      fileName: `A7S3_${seedBase}_Take${takeNum.toString().padStart(2, "0")}.MP4`,
      uploadedBy: uploaders[Math.floor(Math.random() * uploaders.length)],
      createdAt: `2026-05-${(10 + Math.floor(Math.random() * 15)).toString().padStart(2, "0")}`,
      takeNumber: takeNum,
      duration: durations[Math.floor(Math.random() * durations.length)],
      resolution: Math.random() > 0.3 ? "3840×2160" : "1920×1080",
      fileSize: `${(1 + Math.random() * 4).toFixed(1)} GB`,
      frameRate: "24fps",
    });
  }

  return assets;
}
