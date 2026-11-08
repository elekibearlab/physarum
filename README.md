[English](README.en.md) | 日本語

# Physarum

粘菌の動きをまねた、数万の「エージェント」のシミュレーションです。\
各エージェントは前方の左・前・右で足跡（フェロモン）の濃さを読み、濃い方へ曲がって進み、自分も足跡を残します。足跡は広がって薄れます。これだけで、網目・細胞のような模様が生まれます。\


- **ブラウザで触る**:
  - [lab.elekibear.com/demos/physarum/](https://lab.elekibear.com/demos/physarum/)

![2D](docs/images/2d.png)

**2D** — 網目になった粘菌

## できること

- **基本の動き**
  - 動き方のプリセット: 網目・輪・外側へ・細胞・細い筋
  - ドラッグで餌（足跡）を置く
- **パラメータ**
  - 視野の角度と距離・旋回の角度・歩幅・残す量・消える割合・広がる割合
  - 皿の大きさ: 256×144 / 384×216 / 512×288
  - 色: 黄色い粘菌・サイバー・菌糸・白黒

## 技術構成

- React 19
- TypeScript
- Vite
- Three.js
- Vitest
- Prettier

## 起動方法

**必要なもの**

- [Node.js](https://nodejs.org/) 22.12 以上

リポジトリのフォルダで、次のコマンドを実行します。

```bash
npm install
npm run dev
```

表示された URL（通常は `http://localhost:5173/`）をブラウザで開きます。

右上の「JA | EN」を押すか、URL に `?lang=en` を付けると英語で表示します。

## コードを読むには

[docs/code_guide.md](docs/code_guide.md) に、フォルダ構成と読む順番があります。

## ライセンス

[LICENSE](LICENSE) を参照してください。
