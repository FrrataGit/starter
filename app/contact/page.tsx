import { notFound } from 'next/navigation'
import { chrome } from '@/lib/frrata'
import { mailHref, policyHref, returnsHref, telHref, whatsappHref } from '@/lib/links'
import { Icon } from '@/components/icons'
import { ButtonLink } from '@/components/ui/button'

export const metadata = { title: 'Contact & grievance' }

/** Contact & grievance (mockup § Contact; India's E-Commerce Rules): customer care, the grievance officer, the registered
 *  business and quick help. Every footer, the phone menu and the bag link here. All from the API at runtime. */
export default async function ContactPage() {
  const { shop: s, content } = await chrome()
  if (!s) notFound()
  const care = s.legal.customerCare, officer = s.legal.grievanceOfficer
  const wa = whatsappHref(s.social.whatsapp)
  const a = (href: string | null, text: string) => (href ? <a href={href}>{text}</a> : <span>{text}</span>)
  const help: [string, string | null][] = [
    ['Return or exchange', returnsHref(s)],
    ['Shipping', policyHref(s, 'shipping')],
    ['Questions', content?.pages.some((p) => p.kind === 'faq') ? '/faq' : null],
  ]
  return (
    <>
      <nav className="crumb" aria-label="Breadcrumb"><a href="/">Home</a><Icon name="chev-r" size={16} /><span>Contact &amp; grievance</span></nav>
      <div className="cpg">
        <div className="intro">
          <h1>Contact &amp; grievance</h1>
          {content?.contact ? <p>{content.contact}</p> : null}
        </div>
        <div className="ccards">
          <div className="ccard">
            <h2><Icon name="chat" />Customer care</h2>
            {wa ? <ButtonLink block href={wa}><Icon name="whatsapp" size={20} />WhatsApp us</ButtonLink> : null}
            <div className="row"><Icon name="phone" size={20} /><span className="k">Phone</span>{a(telHref(care.phone), care.phone)}</div>
            <div className="row"><Icon name="mail" size={20} /><span className="k">Email</span>{a(mailHref(care.email), care.email)}</div>
            {care.hours ? <div className="row"><Icon name="clock" size={20} /><span className="k">Hours</span><span>{care.hours}</span></div> : null}
          </div>
          <div className="ccard">
            <div className="hh">
              <h2><Icon name="file" />Grievance officer</h2>
              <details className="hint"><summary aria-label="What is a grievance officer?"><Icon name="info" size={20} /></summary><p>The person who handles complaints.</p></details>
            </div>
            <div className="who"><b>{officer.name}</b><span>{officer.role}</span></div>
            <div className="row"><Icon name="mail" size={20} /><span className="k">Email</span>{a(mailHref(officer.email), officer.email)}</div>
            <div className="row"><Icon name="phone" size={20} /><span className="k">Phone</span>{a(telHref(officer.phone), officer.phone)}</div>
            <div className="row top"><Icon name="pin" size={20} /><span className="k">Address</span><span>{s.legal.address}</span></div>
            <p className="law"><Icon name="clock" size={20} /><span>We reply to a complaint within 48 hours. We resolve it within one month.</span></p>
          </div>
          <div className="ccard">
            <h2><Icon name="shield" />Registered business</h2>
            <div className="row"><Icon name="building" size={20} /><span className="k">Name</span><b>{s.legal.legalName}</b></div>
            <div className="row top"><Icon name="pin" size={20} /><span className="k">Address</span><span>{s.legal.address}</span></div>
            {s.legal.gstin ? <div className="row"><Icon name="file" size={20} /><span className="k">GSTIN</span><span>{s.legal.gstin}</span></div> : null}
          </div>
          {help.some(([, h]) => h) ? (
            <div className="ccard">
              <h2><Icon name="help" />Quick help</h2>
              <nav className="short" aria-label="Quick help">
                {help.filter(([, h]) => h).map(([label, h]) => (h!.startsWith('/') ? <a key={label} href={h!}>{label}<Icon name="chev-r" size={20} /></a> : <a key={label} href={h!}>{label}<Icon name="chev-r" size={20} /></a>))}
              </nav>
            </div>
          ) : null}
        </div>
      </div>
    </>
  )
}
