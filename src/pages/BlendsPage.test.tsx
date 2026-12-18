import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BlendsPage } from './BlendsPage'
import { setupPrompt } from '../lib/blend-prompt'

const taxonomy = [
  { number: 1, name: 'System', slug: 'system', page: 'https://acrylblends.github.io/blends/system', subs: [{ name: 'Agentic operating systems', slug: 'agentic-operating-systems', page: 'https://acrylblends.github.io/blends/system/agentic-operating-systems' }] },
  { number: 2, name: 'Application', slug: 'application', page: 'https://acrylblends.github.io/blends/application', subs: [{ name: 'Productivity', slug: 'productivity', page: 'https://acrylblends.github.io/blends/application/productivity' }] },
  { number: 13, name: 'Media', slug: 'media', page: 'https://acrylblends.github.io/blends/media', subs: [{ name: 'Music', slug: 'music', page: 'https://acrylblends.github.io/blends/media/music' }, { name: 'Graphics', slug: 'graphics', page: 'https://acrylblends.github.io/blends/media/graphics' }] },
]

const baseEntry = {
  kind: 'Blueprint',
  version: '0.1.0',
  license: 'MIT',
  runtime: 'acrylblends',
  origin: 'official',
}

const entry = (id: string, name: string, category: string, categorySlug: string, subcategory: string, subcategorySlug: string, description: string, overrides: Record<string, unknown> = {}) => ({
  ...baseEntry,
  id,
  name,
  path: `blends/${id}`,
  category: category.toLowerCase(),
  description,
  placement: { category, categorySlug, subcategory, subcategorySlug, page: `https://acrylblends.github.io/blends/${categorySlug}/${subcategorySlug}/${id}` },
  page: `https://acrylblends.github.io/blends/${categorySlug}/${subcategorySlug}/${id}`,
  screenshot: `https://acrylblends.github.io/registry/blends/${id}/docs/screenshot.png`,
  ...overrides,
})

const entries = [
  entry('acryl.ade', 'ACRYL ADE', 'Media', 'media', 'Music', 'music', 'ACRYL ADE is an Agent Development Environment.'),
  entry('acrylblends.daw', 'ACRYLDAW', 'Media', 'media', 'Music', 'music', 'An agent-driven music studio.', { version: '0.15.3' }),
  entry('acrylblends.photo-gallery', 'Photo Gallery', 'Media', 'media', 'Graphics', 'graphics', 'A gallery of pictures.'),
  entry('acryl.aos', 'ACRYL AOS', 'System', 'system', 'Agentic operating systems', 'agentic-operating-systems', 'A desktop for apps.'),
  entry('inboxxobni.team-notes', 'Team Notes', 'Application', 'application', 'Productivity', 'productivity', 'Multi-user notes.', {
    origin: 'community',
    publisher: 'inboxxobni',
    repository: 'https://github.com/inboxxobni/team-notes',
    ref: 'v0.1.0',
    source: 'github:inboxxobni/team-notes#v0.1.0',
    screenshot: 'https://raw.githubusercontent.com/inboxxobni/team-notes/v0.1.0/docs/screenshot.png',
  }),
  ...Array.from({ length: 50 }, (_, index) =>
    entry(`test.blend-${String(index)}`, `Test Blend ${String(index)}`, 'Media', 'media', 'Music', 'music', `Generated Blend ${String(index)}`)),
]

const catalog = { formatVersion: 1, entries, taxonomy }

function LocationProbe() {
  return <output data-test="location">{useLocation().search}</output>
}

function mockCatalog(document: unknown = catalog) {
  const fetchMock = vi.fn(async () => ({ ok: true, status: 200, json: async () => document }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function renderPage(initial = '/blends') {
  return render(
    <MemoryRouter initialEntries={[initial]}>
      <BlendsPage />
      <LocationProbe />
    </MemoryRouter>,
  )
}

const byTest = (id: string): HTMLElement => {
  const found = document.querySelector(`[data-test="${id}"]`)
  if (!(found instanceof HTMLElement)) throw new Error(`no element with data-test="${id}"`)
  return found
}

const allByTest = (id: string): HTMLElement[] => [...document.querySelectorAll(`[data-test="${id}"]`)].filter((found): found is HTMLElement => found instanceof HTMLElement)

function mockClipboard() {
  const writeText = vi.fn(async () => undefined)
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
  return writeText
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  Reflect.deleteProperty(navigator, 'clipboard')
})

describe('the Blends page', () => {
  it('shows the taxonomy and the store with the catalog counts and cards', async () => {
    const fetchMock = mockCatalog()
    renderPage()
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Blends store' })).toBeTruthy())
    expect(fetchMock).toHaveBeenCalledWith('https://acrylblends.github.io/registry/catalog.json', expect.any(Object))

    const categories = allByTest('taxonomy-category')
    expect(categories).toHaveLength(3)
    expect(categories[0]?.textContent).toContain('01')
    expect(categories[0]?.textContent).toContain('System')
    expect(categories[0]?.textContent).toContain('Agentic operating systems')
    expect(categories[2]?.textContent).toContain('13')
    expect(categories[2]?.textContent).toContain('Media')
    expect(categories[2]?.textContent).toContain('Music · Graphics')
    expect(categories[0]?.getAttribute('href')).toBe('https://acrylblends.github.io/blends/system')
    expect(screen.getByRole('link', { name: /Publish here/ }).getAttribute('href')).toContain('/docs/blends/building-and-publishing/publish-to-acrylblends')

    expect(byTest('blend-store-origin-all').textContent).toBe('All (55)')
    expect(byTest('blend-store-origin-official').textContent).toBe('Official (54)')
    expect(byTest('blend-store-origin-community').textContent).toBe('Community (1)')
    expect(byTest('blend-store-showing').textContent).toBe('Showing 48 of 55')
    expect(allByTest('blend-store-card')).toHaveLength(48)

    const card = document.querySelector('[data-blend="acryl.ade"]') as HTMLElement
    expect(within(card).getByRole('heading', { name: 'ACRYL ADE' })).toBeTruthy()
    expect(card.textContent).toContain('Official')
    expect(card.textContent).toContain('acryl.ade')
    expect(card.textContent).toContain('ACRYL ADE is an Agent Development Environment.')
    expect(card.textContent).toContain('Media › Music')
    expect(card.textContent).toContain('0.1.0')
    expect(within(card).getByTitle('npm create @acryldev/blends my-app -- --from acryl.ade')).toBeTruthy()
    expect(card.querySelector('[data-test="copy-setup-prompt"]')).toBeTruthy()
    expect(within(card).getByRole('link', { name: /View/ }).getAttribute('href')).toBe('https://acrylblends.github.io/blends/media/music/acryl.ade')
    expect(within(card).getByRole('link', { name: 'Run on WebBoxes.ai' }).getAttribute('href')).toBe('https://webboxes.ai/dashboard/webboxes?blend=acryl.ade')
    expect(card.querySelector('img')?.getAttribute('src')).toBe('https://acrylblends.github.io/registry/blends/acryl.ade/docs/screenshot.png')
  })

  it('filters by origin, category and subcategory, and reflects them in the URL', async () => {
    mockCatalog()
    renderPage()
    const showing = () => byTest('blend-store-showing').textContent

    fireEvent.click(await waitFor(() => byTest('blend-store-origin-community')))
    expect(showing()).toBe('Showing 1 of 1')
    expect(byTest('location').textContent).toBe('?origin=community')
    expect(document.querySelector('[data-blend="inboxxobni.team-notes"]')).toBeTruthy()
    expect(document.querySelector('[data-blend="acryl.ade"]')).toBeNull()

    fireEvent.click(byTest('blend-store-origin-all'))
    const rail = screen.getByRole('navigation', { name: 'Categories' })
    fireEvent.click(within(rail).getByRole('button', { name: /Media/ }))
    expect(byTest('location').textContent).toBe('?cat=media')
    expect(within(rail).getByRole('button', { name: /Media/ }).getAttribute('aria-pressed')).toBe('true')
    const subcategories = screen.getByRole('group', { name: 'Subcategories of Media' })
    expect(within(subcategories).getByRole('button', { name: 'Music (52)' }).getAttribute('aria-pressed')).toBe('false')

    fireEvent.click(within(subcategories).getByRole('button', { name: 'Music (52)' }))
    expect(byTest('location').textContent).toBe('?cat=media&sub=music')
    expect(showing()).toBe('Showing 48 of 52')
    expect(document.querySelector('[data-blend="acrylblends.photo-gallery"]')).toBeNull()
  })

  it('searches name, id and description, and clears an empty result', async () => {
    mockCatalog()
    renderPage()
    const search = await waitFor(() => byTest('blend-store-search'))

    fireEvent.change(search, { target: { value: 'drum' } })
    expect(byTest('location').textContent).toBe('?q=drum')
    expect(screen.getByText('No Blend matches.')).toBeTruthy()
    expect(document.querySelector('[data-test="blend-store-showing"]')).toBeNull()

    fireEvent.change(search, { target: { value: 'acrylblends.photo-gallery' } })
    expect(byTest('blend-store-showing').textContent).toBe('Showing 1 of 1')
    expect(document.querySelector('[data-blend="acrylblends.photo-gallery"]')).toBeTruthy()

    fireEvent.change(search, { target: { value: 'ACRYL ADE' } })
    expect(byTest('blend-store-showing').textContent).toBe('Showing 1 of 1')
    expect(document.querySelector('[data-blend="acryl.ade"]')).toBeTruthy()

    fireEvent.change(search, { target: { value: 'agent-driven music studio' } })
    expect(byTest('blend-store-showing').textContent).toBe('Showing 1 of 1')
    expect(document.querySelector('[data-blend="acrylblends.daw"]')).toBeTruthy()

    fireEvent.change(search, { target: { value: 'zzzz-nothing' } })
    expect(screen.getByText('No Blend matches.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Clear the search and filters' }))
    expect(byTest('location').textContent).toBe('')
    expect(byTest('blend-store-showing').textContent).toBe('Showing 48 of 55')
  })

  it('loads a filtered deep link and pages through the remaining cards with Show more', async () => {
    mockCatalog()
    renderPage('/blends?origin=official&cat=media&sub=music')
    expect(await waitFor(() => byTest('blend-store-showing'))).toBeTruthy()
    expect((byTest('blend-store-search') as HTMLInputElement).value).toBe('')
    expect(byTest('blend-store-origin-official').getAttribute('aria-pressed')).toBe('true')
    expect(byTest('blend-store-showing').textContent).toBe('Showing 48 of 52')

    fireEvent.click(byTest('blend-store-more'))
    expect(byTest('blend-store-showing').textContent).toBe('Showing 52 of 52')
    expect(document.querySelector('[data-test="blend-store-more"]')).toBeNull()
  })

  it('copies the command and the setup prompt, and shows the community WebBoxes link', async () => {
    mockCatalog()
    const writeText = mockClipboard()
    renderPage()
    await waitFor(() => expect(allByTest('blend-store-card').length).toBeGreaterThan(0))
    const ade = document.querySelector('[data-blend="acryl.ade"]') as HTMLElement

    fireEvent.click(within(ade).getByRole('button', { name: /Copy command for/ }))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith('npm create @acryldev/blends my-app -- --from acryl.ade'))
    expect(within(ade).getByRole('button', { name: 'Copied' })).toBeTruthy()

    fireEvent.click(ade.querySelector('[data-test="copy-setup-prompt"]') as HTMLElement)
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(setupPrompt({ id: 'acryl.ade', name: 'ACRYL ADE' })))
    expect((ade.querySelector('[data-test="copy-setup-prompt"]') as HTMLElement).textContent).toContain('Copied')

    const notes = document.querySelector('[data-blend="inboxxobni.team-notes"]') as HTMLElement
    expect(notes).toBeTruthy()
    expect(within(notes).getByRole('link', { name: 'Run on WebBoxes.ai' }).getAttribute('href')).toBe('https://webboxes.ai/dashboard/webboxes?github=https%3A%2F%2Fgithub.com%2Finboxxobni%2Fteam-notes')
  })

  it('shows the failure state when the catalog cannot be read', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 503, json: async () => ({}) })))
    renderPage()
    expect(await screen.findByText('The Blend registry did not answer')).toBeTruthy()
    expect(screen.getByRole('link', { name: /acrylblends.github.io/ }).getAttribute('href')).toBe('https://acrylblends.github.io/blends')
  })
})
