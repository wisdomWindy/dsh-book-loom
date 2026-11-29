import React from 'react'
import { createRoot } from 'react-dom/client'
import { BookLoomApp } from './client-app.jsx'
import { STYLES } from './styles.js'

// 独立 HTML 互动页入口：不依赖 DSH 宿主模块表，React / ReactDOM 随 bundle 一起打包。
// 样式由本入口注入；数据仍走同源 REST `/api/dsh-book-loom`。
if (!document.getElementById('book-loom-standalone-styles')) {
  const style = document.createElement('style')
  style.id = 'book-loom-standalone-styles'
  style.textContent = STYLES
  document.head.appendChild(style)
}

const mount = document.getElementById('book-loom-root')
if (mount) {
  createRoot(mount).render(<BookLoomApp />)
}
