import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { sampleData } from '../../../src/lib/sample-studio'
import Reserve from '../../../src/services/app/page/reserve'

const meta = {
  id: 'app-reserve',
  title: '사용자/예약',
  component: Reserve,
  parameters: { nextjs: { navigation: { pathname: '/reserve' } } },
} satisfies Meta<typeof Reserve>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {
  name: '맞추기',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const [people] = await canvas.findAllByRole('slider', { name: '사람' })
    people.focus()
    await userEvent.keyboard('{End}')
    await expect(people).toHaveAttribute('aria-valuetext', `${Math.max(...sampleData.rooms.map(({ maxPeople }) => maxPeople))}명`)
  },
}
export const Picking: Story = {
  name: '시각 누르기',
  parameters: { nextjs: { navigation: { pathname: '/reserve', query: { room: sampleData.rooms.at(-1)!.slug, step: 'time' } } } },
  play: async ({ canvasElement }) => {
    const [time] = await within(canvasElement).findAllByRole('button', { name: /^\d{2}:\d{2}부터/ })
    await userEvent.click(time)
  },
}
