import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

/* 파일 순서: import → type → interface → 상수 → 함수. .ts 와 .tsx 가 같이 쓴다 */
const TYPE_NODES = 'TSTypeAliasDeclaration, ExportNamedDeclaration[declaration.type="TSTypeAliasDeclaration"]'
const INTERFACE_NODES = 'TSInterfaceDeclaration, ExportNamedDeclaration[declaration.type="TSInterfaceDeclaration"]'
const VALUE_NODES = 'VariableDeclaration, FunctionDeclaration, ExportNamedDeclaration[declaration.type=/^(VariableDeclaration|FunctionDeclaration)$/]'
const BLOCK_ORDER_RULES = [
  {
    selector: `Program > :matches(${VALUE_NODES}) ~ :matches(${TYPE_NODES}, ${INTERFACE_NODES})`,
    message: 'type 과 interface 는 상수, 함수보다 위에 둔다 (import → type → interface → 상수 → 함수).',
  },
  {
    selector: `Program > :matches(${INTERFACE_NODES}) ~ :matches(${TYPE_NODES})`,
    message: 'type 은 interface 보다 위에 둔다 (import → type → interface → 상수 → 함수).',
  },
]

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    /* 퍼블리싱 모듈화 강제: 화면 파일에는 sx 를 쓰지 않는다.
       스타일은 styled() 로 정의해서 공통 모듈(common/style)을 가져다 쓰고, 그 화면 전용 모양만 컴포넌트 파일 맨 아래에 둔다.
       props 가 2개 이상이면 interface 로 쓴다 */
    files: ['src/app/**/*.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXAttribute[name.name='sx']",
          message: 'sx 는 쓰지 않는다. 스타일은 공통 모듈(common/style)을 가져다 쓰거나, 허락을 받아 styled() 로 정의한다.',
        },
        {
          selector: 'VariableDeclarator[id.name=/^[A-Z]/] > ArrowFunctionExpression > ObjectPattern.params > TSTypeAnnotation > TSTypeLiteral:has(> TSPropertySignature ~ TSPropertySignature)',
          message: 'props 가 2개 이상이면 interface 로 쓴다 (1개면 인자에 바로 적는다).',
        },
        ...BLOCK_ORDER_RULES,
      ],
    },
  },
  {
    /* 파일 순서 강제(.ts): .tsx 는 위 블록에 같이 들어 있다 */
    files: ['src/app/**/*.ts'],
    rules: {
      'no-restricted-syntax': ['error', ...BLOCK_ORDER_RULES],
    },
  },
])
