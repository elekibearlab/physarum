[English](README.en.md) | 日本語

# Physarum

粘菌の動きをまねた、数万のエージェントのシミュレーションです。\
各エージェントは前方から足跡（フェロモン）の濃さを読み、濃い方へ曲がって進みます。\
自分も足跡を残すことで、網目・細胞のような模様が生まれます。


- **ブラウザで触る**:
  - [lab.elekibear.com/demos/physarum/](https://lab.elekibear.com/demos/physarum/)

![2D](docs/images/2d.png)

**2D** — 網目になった粘菌

## できること

- **基本の動き**
  - 動き方のプリセット: 網目・輪・外側へ・細胞・細い筋
  - ドラッグで餌（足跡）を置く
- **3D**
  - ボクセルの箱の中で、前・上下左右の 5 か所を読んで動く
  - プリセット: 立体の網目・球から内へ（カメラはドラッグで回せる）
  - 表示: 点・メッシュ
- **パラメータ**
  - センサーの角度と距離・回転角・歩幅・残す量・薄れる割合・広がる割合
  - 盤面の大きさ: 256×144 / 384×216 / 512×288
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

## フォルダ構成

```
src/
  core/      粘菌のコアロジック。まずここを読む
  data/      動き方のプリセット
  view2d/    2D の画面
  ui/        画面の共通部品
  shared/    キーボード操作・言語・色
tests/       テストコード
```

## コードの読みどころ

ロジックは `src/core/` にまとまっています。フレームワークやライブラリに依存しない純粋なコードなので、ここを読むと仕組みが分かります。

1. **[`src/core/physarum.ts`](src/core/physarum.ts)** — 3 点で足跡を読む → 曲がる → 進んで足跡を残す → 盤面全体を広げて薄める
2. **[`src/core/params.ts`](src/core/params.ts)** — パラメータ（センサーの角度と距離・回転角・歩幅など）
3. **[`src/data/presets.ts`](src/data/presets.ts)** — 動き方のプリセット（網目・輪・外側へ・細胞・細い筋）
4. **[`src/shared/palette.ts`](src/shared/palette.ts)** — 足跡の濃さを色に変える表
5. **[`src/view2d/scene/useSimScene.ts`](src/view2d/scene/useSimScene.ts)** — 盤面への描画

1 匹のエージェントは、前方の左・前・右の足跡を読んで向きを決めます。\
コアとなるのは、この分岐の部分です（`step` の中）。

```ts
if (front > left && front > right) {
  // 前が一番濃い: そのまま進む
} else if (front < left && front < right) {
  // 左右の両方が前より濃い: どちらかへランダムに曲がる
  next += sim.random() < 0.5 ? turnAngle : -turnAngle;
} else if (left > right) {
  next += turnAngle; // 左が濃い
} else if (right > left) {
  next -= turnAngle; // 右が濃い
}
```

曲がったら歩幅だけ進み、着いたマスに足跡を `deposit` だけ足します。\
全員が動いたあと、`diffuseAndDecay` が盤面全体を直します。\
各マスを「周りの 3 × 3 マスの平均」と混ぜ（`diffuse`）、少し消します（`decay`）。

```ts
scratch[here + col] = (trail[here + col] * keep + (sum / 9) * params.diffuse) * fade;
```

足跡が広がるので、他のエージェントの足跡に気づきやすくなります。\
広がるほど太く、薄れるほど細くなります。\
盤面の端はつながっていて、片側から出ると反対側から戻ります。

## 参考

- Jeff Jones, "Characteristics of pattern formation and evolution in approximations of Physarum transport networks", *Artificial Life* 16 (2010)
- Sage Jenson, "Physarum" (sagejenson.com)

## ドキュメント

- [コードガイド](docs/code_guide.md) — 手を入れるときの決まり

## ライセンス

[LICENSE](LICENSE) を参照してください。
