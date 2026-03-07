import React, { useRef } from 'react'
import { ReactFlowProvider } from 'reactflow'
import { Canvas } from './components/Canvas'
import { Inventory } from './components/Inventory'
import { Loom } from './components/Loom'
import { useStore } from './store/useStore'
import { ExportPayload } from './types'

type ErrorBoundaryState = {
  error: Error | null
}

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error) {
    console.error('运行时错误:', error)
  }

  handleClearStorage = () => {
    localStorage.clear()
    window.location.reload()
  }

  render() {
    if (this.state.error) {
      return (
        <div className="h-screen flex items-center justify-center bg-gray-50">
          <div className="max-w-xl w-full bg-white border rounded p-6 shadow">
            <h1 className="text-lg font-semibold mb-2">页面发生错误</h1>
            <p className="text-sm text-gray-600 mb-4">
              可能是本地缓存或运行时异常导致，已捕获错误用于定位。
            </p>
            <pre className="text-xs bg-gray-100 p-3 rounded overflow-auto max-h-60 mb-4">
              {this.state.error.message}
            </pre>
            <div className="flex gap-2">
              <button
                onClick={this.handleClearStorage}
                className="px-3 py-1 rounded bg-red-600 text-white text-sm hover:bg-red-500"
              >
                清空本地数据并重载
              </button>
              <button
                onClick={() => window.location.reload()}
                className="px-3 py-1 rounded bg-gray-700 text-white text-sm hover:bg-gray-600"
              >
                仅重载
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

function AppShell() {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const { exportJson, importJson, exportMarkdown, resetToSeed, provider } = useStore()

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  const handleExportJson = () => {
    const payload = exportJson()
    const filename = `worldtree-demo-v4-${payload.exportedAt}.json`
    downloadFile(JSON.stringify(payload, null, 2), filename, 'application/json')
  }

  const handleExportMarkdown = () => {
    const markdown = exportMarkdown()
    if (!markdown) return
    const filename = `worldtree-demo-v4-${Date.now()}.md`
    downloadFile(markdown, filename, 'text/markdown')
  }

  const isExportPayload = (value: unknown): value is ExportPayload => {
    if (!value || typeof value !== 'object') return false
    const payload = value as ExportPayload
    return payload.version === 'worldtree-demo-v4@1' && payload.template === 'xianxia'
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleImportChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const text = String(reader.result || '')
        const parsed = JSON.parse(text)
        if (!isExportPayload(parsed)) {
          throw new Error('不支持的导入格式')
        }
        importJson(parsed)
      } catch (error) {
        console.error('导入失败:', error)
        alert('导入失败，请检查文件格式')
      } finally {
        event.target.value = ''
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="h-screen flex flex-col">
      <header className="bg-gray-800 text-white p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold">WorldTree Demo V4</h1>
          <div className="flex items-center gap-2 text-sm">
            <span className="px-2 py-1 rounded bg-gray-700">
              {provider === 'mock' ? '演示模式' : '真实模式'}
            </span>
            {provider === 'mock' && (
              <span className="text-yellow-300">(Mock 模式)</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={resetToSeed}
            className="px-3 py-1 rounded bg-red-600 hover:bg-red-500 text-sm"
          >
            重置
          </button>
          <button
            onClick={handleImportClick}
            className="px-3 py-1 rounded bg-gray-700 hover:bg-gray-600 text-sm"
          >
            导入 JSON
          </button>
          <button
            onClick={handleExportJson}
            className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-500 text-sm"
          >
            导出 JSON
          </button>
          <button
            onClick={handleExportMarkdown}
            className="px-3 py-1 rounded bg-green-600 hover:bg-green-500 text-sm"
          >
            导出 Markdown
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImportChange}
          />
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-80 bg-gray-100 p-4 border-r">
          <Inventory />
        </aside>

        <main className="flex-1 bg-white">
          <ReactFlowProvider>
            <Canvas />
          </ReactFlowProvider>
        </main>

        <aside className="w-96 bg-gray-50 p-4 border-l">
          <Loom />
        </aside>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  )
}
