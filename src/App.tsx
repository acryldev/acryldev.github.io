import { Route, Routes } from 'react-router-dom'
import { LegacyRedirect } from './components/LegacyRedirect'
import { Shell } from './components/Shell'
import { BlendsPage } from './pages/BlendsPage'
import { BootcampPage } from './pages/BootcampPage'
import { DocsPage } from './pages/DocsPage'
import { EventsPage } from './pages/EventsPage'
import { HomePage } from './pages/HomePage'
import { PackagePage } from './pages/PackagePage'
import { PackagesPage } from './pages/PackagesPage'
import { RebasedPage } from './pages/RebasedPage'
import { QrPage } from './pages/QrPage'
import { UiPage } from './pages/UiPage'
import { UpdatesPage } from './pages/UpdatesPage'
import { WorkshopPanelPage } from './pages/WorkshopPanelPage'
import { WorkshopChatPage } from './pages/WorkshopChatPage'
import { EcosystemPage } from './pages/EcosystemPage'
import { AcrylMicrovmPage } from './pages/AcrylMicrovmPage'
import { AcrylMicrovmtsPage } from './pages/AcrylMicrovmtsPage'
import { AcrylvaultPage } from './pages/AcrylvaultPage'
import { ProjectDocs } from './components/docs/ProjectDocs'
import { AcrylaxiPage } from './pages/AcrylaxiPage'
import { GuidePage } from './pages/GuidePage'
import { build, concepts, reference, start, vision } from './lib/guides'

export function App() {
  return (
    <Routes>
      <Route element={<Shell />}>
        <Route index element={<HomePage />} />
        <Route path="acrylaxi" element={<AcrylaxiPage />} />
        <Route path="start" element={<GuidePage guide={start} />} />
        <Route path="concepts" element={<GuidePage guide={concepts} />} />
        <Route path="build" element={<GuidePage guide={build} />} />
        <Route path="reference" element={<GuidePage guide={reference} />} />
        <Route path="vision" element={<GuidePage guide={vision} />} />
        <Route path="ecosystem" element={<EcosystemPage />} />
        <Route path="acrylmicrovm" element={<AcrylMicrovmPage />} />
        <Route path="acrylmicrovmts" element={<AcrylMicrovmtsPage />} />
        <Route path="acrylvault" element={<AcrylvaultPage />} />
        <Route path="acrylvault/docs/*" element={<ProjectDocs dataUrl="/acrylvault/docs/data.json" projectUrl="/acrylvault" />} />
        <Route path="acrylmicrovm/docs/*" element={<ProjectDocs dataUrl="/acrylmicrovm/docs/data.json" projectUrl="/acrylmicrovm" />} />
        <Route path="acrylmicrovmts/docs/*" element={<ProjectDocs dataUrl="/acrylmicrovmts/docs/data.json" projectUrl="/acrylmicrovmts" />} />
        <Route path="blends" element={<BlendsPage />} />
        <Route path="ecosystem/plugins" element={<PackagesPage />} />
        <Route path="ecosystem/plugins/:owner/*" element={<PackagePage />} />
        <Route path="packages/*" element={<LegacyRedirect from="/packages" to="/ecosystem/plugins" />} />
        <Route path="ui" element={<UiPage />} />
        <Route path="docs/platform" element={<DocsPage />} />
        <Route path="docs" element={<ProjectDocs dataUrl="/docs/data.json" projectUrl="/" />} />
        <Route path="docs/*" element={<ProjectDocs dataUrl="/docs/data.json" projectUrl="/" />} />
        <Route path="qr" element={<QrPage />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="events/acrylbootcamp" element={<BootcampPage />} />
        <Route path="events/rebaseddotwtf" element={<RebasedPage />} />
        <Route path="workshoppanel" element={<WorkshopPanelPage />} />
        <Route path="workshoppanel/chat" element={<WorkshopChatPage />} />
        <Route path="updates" element={<UpdatesPage />} />
        <Route path="*" element={<div className="not-found page-width"><span>404</span><h1>Page not found.</h1></div>} />
      </Route>
    </Routes>
  )
}
