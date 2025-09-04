/// <reference types="vite/client" />

// Để TS hiểu các file .vue khi import
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

// (Tuỳ chọn) Khai rõ các biến môi trường bạn dùng
interface ImportMetaEnv {
  readonly VITE_GOOGLE_MAPS_API_KEY?: string
  // thêm các biến VITE_ khác nếu cần
}

// Khai báo ImportMeta có 'env' (sẽ kế thừa từ vite/client)
interface ImportMeta {
  readonly env: ImportMetaEnv
}
