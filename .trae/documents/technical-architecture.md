## 1. 架构设计

```mermaid
graph TD
    A["前端 React"] -->|HTTP API| B["后端 Flask"]
    B --> C["图片处理模块 Python"]
    B --> D["数据库 SQLite"]
    C --> E["OpenCV / Pillow"]
    D --> F["珠子档案表"]
    D --> G["照片记录表"]
    H["本地文件系统"] -->|存储照片| I["uploads/original"]
    H -->|存储校正图| J["uploads/corrected"]
```

## 2. 技术描述

- **前端**：React@18 + TypeScript + Vite + TailwindCSS@3
- **初始化工具**：Vite 官方脚手架
- **后端**：Flask@3 + Python@3.10
- **数据库**：SQLite3（本地文件存储，无需额外服务）
- **图片处理**：OpenCV@4 + Pillow@10 + NumPy
- **状态管理**：React Hooks (useState, useEffect) + React Router
- **UI 组件库**：原生 TailwindCSS 组件，不引入额外 UI 库

## 3. 目录结构

```
o3/
├── frontend/                    # 前端模块
│   ├── src/
│   │   ├── components/         # 公共组件
│   │   ├── pages/              # 页面组件
│   │   ├── services/           # API 服务
│   │   ├── types/              # TypeScript 类型定义
│   │   └── App.tsx
│   └── package.json
├── backend/                     # 后端模块
│   ├── app.py                  # Flask 入口
│   ├── models.py               # 数据模型
│   ├── routes/                 # API 路由
│   └── requirements.txt
├── image_processor/             # 图片处理模块
│   ├── __init__.py
│   ├── gray_card_detector.py   # 灰卡识别
│   ├── color_corrector.py      # 色彩校正
│   └── utils.py                # 工具函数
├── uploads/                     # 图片存储目录
│   ├── original/
│   └── corrected/
└── data/                        # 数据库目录
    └── jade.db
```

## 4. 路由定义

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | 档案列表页 | 展示所有珠子档案卡片 |
| `/bead/:id` | 档案详情页 | 展示图片对比和详细参数 |
| `/bead/new` | 新增档案页 | 创建新的珠子档案 |
| `/bead/:id/edit` | 编辑档案页 | 修改已有档案信息 |

## 5. API 定义

### TypeScript 类型定义

```typescript
interface Bead {
  id: number;
  name: string;
  material: string;           // 料种：且末料、青海料等
  origin: string;             // 产地
  count: number;              // 颗数
  size: string;               // 尺寸 mm
  weight: number;             // 重量 g
  color: string;              // 颜色描述
  texture: string;            // 质地描述
  notes: string;              // 备注
  createdAt: string;
  updatedAt: string;
}

interface BeadPhoto {
  id: number;
  beadId: number;
  originalPath: string;
  correctedPath: string;
  grayCardDetected: boolean;
  colorDeviation: {
    r: number;
    g: number;
    b: number;
    colorTemp: number;
  } | null;
  createdAt: string;
}

interface UploadResponse {
  success: boolean;
  photo: BeadPhoto;
  message?: string;
}
```

### REST API 接口

| 方法 | 路径 | 说明 | 请求体 | 响应 |
|------|------|------|--------|------|
| GET | `/api/beads` | 获取档案列表 | - | `Bead[]` |
| GET | `/api/beads/:id` | 获取档案详情 | - | `Bead` |
| POST | `/api/beads` | 创建档案 | `Omit<Bead, 'id' | 'createdAt' | 'updatedAt'>` | `Bead` |
| PUT | `/api/beads/:id` | 更新档案 | 同上 | `Bead` |
| DELETE | `/api/beads/:id` | 删除档案 | - | `{ success: boolean }` |
| GET | `/api/beads/:id/photos` | 获取档案照片列表 | - | `BeadPhoto[]` |
| POST | `/api/beads/:id/upload` | 上传并处理照片 | `multipart/form-data (file)` | `UploadResponse` |
| DELETE | `/api/photos/:id` | 删除照片 | - | `{ success: boolean }` |

## 6. 服务端架构

```mermaid
graph LR
    A["API Routes<br>/routes"] --> B["Service Layer"]
    B --> C["Data Access<br>/models.py"]
    B --> D["Image Processor<br>/image_processor"]
    C --> E["SQLite DB"]
    D --> F["OpenCV + Pillow"]
    F --> G["File System<br>/uploads"]
```

## 7. 数据模型

### 7.1 ER 图

```mermaid
erDiagram
    BEAD ||--o{ BEAD_PHOTO : has
    BEAD {
        INTEGER id PK
        TEXT name
        TEXT material
        TEXT origin
        INTEGER count
        TEXT size
        REAL weight
        TEXT color
        TEXT texture
        TEXT notes
        DATETIME created_at
        DATETIME updated_at
    }
    BEAD_PHOTO {
        INTEGER id PK
        INTEGER bead_id FK
        TEXT original_path
        TEXT corrected_path
        BOOLEAN gray_card_detected
        REAL dev_r
        REAL dev_g
        REAL dev_b
        REAL color_temp
        DATETIME created_at
    }
```

### 7.2 DDL 语句

```sql
CREATE TABLE IF NOT EXISTS bead (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    material TEXT NOT NULL,
    origin TEXT,
    count INTEGER DEFAULT 0,
    size TEXT,
    weight REAL DEFAULT 0,
    color TEXT,
    texture TEXT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bead_photo (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    bead_id INTEGER NOT NULL,
    original_path TEXT NOT NULL,
    corrected_path TEXT NOT NULL,
    gray_card_detected BOOLEAN DEFAULT 0,
    dev_r REAL,
    dev_g REAL,
    dev_b REAL,
    color_temp REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bead_id) REFERENCES bead(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_bead_photo_bead_id ON bead_photo(bead_id);
```

## 8. 图片处理模块设计

### 8.1 灰卡识别算法

1. 将图像转换为 Lab 色彩空间
2. 检测 L 通道在 18% 灰区间（117-127）的像素区域
3. 寻找最大的连通区域，判断是否为矩形灰卡
4. 计算该区域的平均 RGB 值，与标准灰 (128,128,128) 比较

### 8.2 色彩校正算法

1. 计算每个通道的校正系数：`coef = 128 / avg_channel`
2. 对全图应用线性变换：`new_pixel = pixel * coef`
3. 截断超出 0-255 范围的值
4. 可选：对白平衡点进行微调

### 8.3 色彩偏差计算

- RGB 偏差：各通道与 128 的差值百分比
- 色温偏差：基于 RGB 比值计算相关色温 (CCT)
