import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { InstallBox } from './InstallBox'

describe('install box', () => {
  it('shows the one-line install and switches between macOS/Linux, Windows and Homebrew', () => {
    const { container } = render(<InstallBox />)
    const code = () => container.querySelector('code')?.textContent ?? ''
    fireEvent.click(screen.getByRole('tab', { name: 'macOS / Linux' }))
    expect(code()).toContain('curl -fsSL https://acryl.dev/install.sh | bash')
    fireEvent.click(screen.getByRole('tab', { name: 'Windows' }))
    expect(code()).toContain('irm https://acryl.dev/install.ps1 | iex')
    fireEvent.click(screen.getByRole('tab', { name: 'Homebrew' }))
    expect(code()).toContain('brew install acryl')
  })

  it('links the Homebrew formula and says how to update it', () => {
    const { container } = render(<InstallBox />)
    expect(container.querySelector('a[href="https://formulae.brew.sh/formula/acryl"]')).toBeTruthy()
    expect(container.textContent).toContain('brew upgrade acryl updates it')
  })
})
