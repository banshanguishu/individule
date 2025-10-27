/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  // 新增：强制生成 font-zcool 类
  safelist: ['font-zcool'],
  theme: {
    extend: {
      fontFamily: {},
    },
  },
  corePlugins: {
    supports: false,
  },
  plugins: [],
}
