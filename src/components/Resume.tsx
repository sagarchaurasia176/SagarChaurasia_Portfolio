import { useEffect, useRef, useState } from "react"
import { Document, Page, pdfjs } from "react-pdf"
import { ExternalLink, FileText, Maximize2, Minus, Plus } from "lucide-react"
import { profile } from "../data/profile"
import "react-pdf/dist/Page/AnnotationLayer.css"
import "react-pdf/dist/Page/TextLayer.css"

pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString()

export default function Resume({ expand }: { expand?: () => void }) {
  const container = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [pages, setPages] = useState(0)
  const [renderedWidth, setRenderedWidth] = useState(0)
  const [failed, setFailed] = useState(false)
  const pageWidth = Math.round(width * zoom)
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)))
    observer.observe(container.current!)
    return () => observer.disconnect()
  }, [])
  const error = <p role="alert">Couldn’t load the preview. <a href={profile.links.resume} target="_blank" rel="noreferrer">Open on Google Drive</a></p>
  return <>
    <div className="tools">
      <strong><FileText size={17} aria-hidden />Résumé</strong>
      <a className="drive-link" href={profile.links.resume} target="_blank" rel="noreferrer" aria-label="Open resume in Google Drive" title="Open in Google Drive">
        <ExternalLink size={16} /><span>Google Drive</span>
      </a>
      {expand ? <button className="expand" onClick={expand}><Maximize2 size={15} />Full view</button> : <>
        <button className="icon" aria-label="Zoom out" disabled={zoom <= 0.75} onClick={() => setZoom(zoom - 0.25)}><Minus /></button>
        <button className="zoom" aria-label="Fit to width" title="Fit to width" onClick={() => setZoom(1)}>{zoom * 100}%</button>
        <button className="icon" aria-label="Zoom in" disabled={zoom >= 3} onClick={() => setZoom(zoom + 0.25)}><Plus /></button>
      </>}
    </div>
    <div className="paper" ref={container} tabIndex={0}>
      {failed ? error : <Document suspense={false} file="/sagar-chaurasia.pdf" onLoadSuccess={({ numPages }) => setPages(numPages)}
        externalLinkTarget="_blank" loading={<p role="status">Opening résumé…</p>} error={error}>
        {pageWidth !== renderedWidth && <p className="rendering" role="status">Rendering résumé…</p>}
        {width > 0 && Array.from({ length: pages }, (_, i) => <Page key={i} pageNumber={i + 1}
          width={pageWidth} devicePixelRatio={Math.min(2, window.devicePixelRatio)} loading={null}
          onRenderSuccess={() => { if (i === 0) setRenderedWidth(pageWidth) }}
          onLoadError={() => setFailed(true)} onRenderError={() => setFailed(true)} />)}
      </Document>}
    </div>
  </>
}
