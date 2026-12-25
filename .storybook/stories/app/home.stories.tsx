import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { sampleData } from '../../../src/lib/sample-studio'
import Home from '../../../src/services/app/page/home'

const meta = {
  id: 'app-home',
  title: '사용자/홈',
  component: Home,
  parameters: { nextjs: { navigation: { pathname: '/' } } },
} satisfies Meta<typeof Home>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Preset: Story = {
  name: '한 번에 맞추기',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const preset = sampleData.studio.presets[0]
    const [key] = await canvas.findAllByRole('button', { name: preset.name })
    await userEvent.click(key)
    await expect(key).toHaveAttribute('aria-pressed', 'true')
    await expect(canvas.getAllByRole('slider', { name: '사람' })[0]).toHaveAttribute('aria-valuetext', `${preset.mix.people}명`)
  },
}
