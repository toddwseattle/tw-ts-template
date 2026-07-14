interface AppProps {
  title?: string;
}

export function App({ title = 'tw-ts-template' }: AppProps) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900">{title}</h1>
        <p className="text-gray-500">Vite · React 19 · TypeScript · Tailwind CSS 4</p>
      </div>
    </div>
  );
}

export default App;
