import { HomeScreen } from "./HomeScreen";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-8">
      <header className="flex flex-col gap-2 text-center">
        <h1 className="heading">
          <span aria-hidden="true" className="block text-5xl">
            🎲
          </span>
          <span className="inline-block">ふたりの</span>
          <span className="inline-block">家事ルーレット</span>
        </h1>
        <p className="font-bold">今日の家事を、ゲームで公平に分けよう</p>
      </header>
      <HomeScreen />
    </main>
  );
}
