import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import FilesPage from '../../../src/services/app/page/files'

const meta = {
  id: 'app-files',
  title: '사용자/파일 받기',
  component: FilesPage,
  parameters: { nextjs: { navigation: { pathname: '/files' } } },
} satisfies Meta<typeof FilesPage>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
