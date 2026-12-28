import { Fragment, useEffect, useState } from 'react'
import { ArrowRight, Code2, ExternalLink, FolderOpen, Radio } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Seo } from '../components/Seo'
import { useAuth } from '../context/AuthContext'
import { useProjectsVisibility } from '../context/ProjectsVisibilityContext'
import { sortProjectsByImportance } from '../lib/projectRanking'
import { assetUrl, projectImageUrl, supabase } from '../lib/supabase'
import type { Project } from '../types'
import './HomePage.css'

const projectSlug = (project: Project) => project.slug || `project-${project.id}`
const summarySegmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter('th', { granularity: 'word' })
  : null

function ReadableThai({ text }: { text: string }) {
  if (!summarySegmenter) return text
  return <>{Array.from(summarySegmenter.segment(text), ({ segment, isWordLike }, index) =>
    isWordLike && /\p{Script=Thai}/u.test(segment)
      ? <span className="home-thai-word" key={index}>{segment}</span>
      : <Fragment key={index}>{segment}</Fragment>,
  )}</>
}

const findProject = (projects: Project[], needles: string[]) => projects.find((project) => {
  const searchable = `${project.slug || ''} ${project.name}`.toLocaleLowerCase('th')
  return needles.some((needle) => searchable.includes(needle.toLocaleLowerCase('th')))
})

type EngineeringCaseStudy = {
  number: string
  title: string
  projectNeedles?: string[]
  context: string
  contribution: string
  architecture: string[]
  validation: string
  limitations: string
  source?: boolean
}

const caseStudies: EngineeringCaseStudy[] = [
  {
    number: '01',
    title: 'เครื่องกรองไมโครไฟเบอร์อัตโนมัติ',
    projectNeedles: ['microfiber', 'ไมโครไฟเบอร์'],
    context: 'น้ำทิ้งจากเครื่องซักผ้ามีเส้นใยปะปน จึงทำต้นแบบเครื่องกรองที่ใช้ ESP32 ควบคุมการทำงาน',
    contribution: 'เขียนโปรแกรมลง ESP32 ออกแบบตัวเครื่อง และทดสอบร่วมกับสมาชิกในทีม',
    architecture: ['น้ำทิ้งจากเครื่องซักผ้า', 'ต้นแบบเครื่องกรอง + ESP32', 'นับเส้นใยด้วย ImageJ'],
    validation: 'หลังพักตัวอย่างให้ตกตะกอน 15 นาที ผลที่บันทึกไว้คือนับได้จาก 137 ชิ้น เหลือ 9 ชิ้นหลังกรอง',
    limitations: 'ตัวเลขนี้แสดงจำนวนที่นับได้ ไม่ใช่เปอร์เซ็นต์ประสิทธิภาพ การสรุปผลควรบอกปริมาณตัวอย่าง วิธีนับ และจำนวนครั้งที่ทดลอง',
  },
  {
    number: '02',
    title: 'ระบบตรวจจับวัตถุสำหรับแขนกลและสายพาน',
    projectNeedles: ['wrg', 'innovative robot'],
    context: 'โจทย์การแข่งขันต้องให้ระบบตรวจจับวัตถุและส่งผลไปสั่งงานอุปกรณ์จริง',
    contribution: 'พัฒนาและฝึกโมเดล ใช้กล้องตรวจวัตถุ และเชื่อมผลตรวจจับเข้ากับ Arduino Uno R3 สองชุด',
    architecture: ['กล้อง + โมเดลตรวจจับ', 'Arduino Uno R3 × 2', 'แขนกล + มอเตอร์สายพาน'],
    validation: 'ทดสอบการทำงานร่วมกันในบริบทการแข่งขัน WRG Thailand Championship 2025',
    limitations: 'การทำงานร่วมกับอุปกรณ์จริงยังไม่บอกคุณภาพโมเดล ควรรายงานผลจากชุดทดสอบแยก พร้อม precision/recall และเวลาตอบสนอง',
  },
  {
    number: '03',
    title: 'ระบบเว็บไซต์ Portfolio',
    context: 'ทำเว็บที่แสดงผลงานและให้เจ้าของเว็บจัดการข้อมูลได้ โดยข้อมูลผู้ใช้และสิทธิ์แอดมินต้องแยกจากหน้าเว็บสาธารณะ',
    contribution: 'กำหนดเนื้อหาและทิศทางระบบ ตัดสินใจเลือกการแก้ไข และใช้ AI assistant ช่วยพัฒนาและทบทวนโค้ด',
    architecture: ['Browser: React + TypeScript', 'Supabase: Auth + PostgreSQL + Storage', 'Vercel Function: Contact API'],
    validation: 'กำหนดสิทธิ์ข้อมูลด้วย Row Level Security; มีสคริปต์ตรวจสิทธิ์ผู้ใช้ทั่วไปใน repository',
    limitations: 'มี RLS คุมสิทธิ์ระดับฐานข้อมูล และมีสคริปต์ npm run security:verify สำหรับตรวจการเข้าถึงด้วย anonymous role',
    source: true,
  },
]

export function HomePage() {
  const { isAdmin, loading: authLoading } = useAuth()
  const { maintenance: projectsMaintenance, loading: visibilityLoading } = useProjectsVisibility()
  const [projects, setProjects] = useState<Project[]>([])
  const [projectsLoading, setProjectsLoading] = useState(true)
  const [projectsError, setProjectsError] = useState(false)

  useEffect(() => {
    if (authLoading || visibilityLoading) return
    if (projectsMaintenance && !isAdmin) {
      setProjects([])
      setProjectsError(false)
      setProjectsLoading(false)
      return
    }
    let active = true
    async function loadProjects() {
      setProjectsLoading(true)
      const { data, error } = await supabase.from('projects').select('*').order('created_at', { ascending: false })
      if (!active) return
      setProjectsError(Boolean(error))
      setProjects(sortProjectsByImportance(error ? [] : ((data as Project[]) || [])))
      setProjectsLoading(false)
    }
    void loadProjects()
    return () => { active = false }
  }, [authLoading, visibilityLoading, projectsMaintenance, isAdmin])

  return (
    <>
      <Seo title="Wutthipat Sriyangnok — Computer Engineering Portfolio" description="แฟ้มผลงานด้าน IoT, ระบบหุ่นยนต์ และการพัฒนาเว็บ พร้อมบทบาทและแนวทางทดสอบของแต่ละโครงงาน" path="/" />
      <section className="hero section-pad home-hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="online-dot" /> PORTFOLIO · ZUMO DEV · {new Date().getFullYear()}</div>
          <h1>วิศวกรรม<br /><span>จากการลงมือทำ</span></h1>
          <p className="hero-thai"><ReadableThai text="วุฒิภัทร ศรียางนอก — นักเรียนห้องวิทยาศาสตร์และนวัตกรรม" /><br /><ReadableThai text="สนใจพัฒนาระบบ IoT หุ่นยนต์ และเว็บ โดยเริ่มจากปัญหา ออกแบบ ทดลอง และปรับปรุงจากผลที่ได้" /></p>
          <div className="home-intro-tags" aria-label="ข้อมูลโดยย่อ">
            <span>มัธยมศึกษาปีที่ 6</span><span>IoT · Robotics · Web</span><span>Samut Prakan</span>
          </div>
          <div className="hero-actions">
            <Link className="button" to="/projects"><FolderOpen size={18} /> สำรวจโปรเจกต์ <ArrowRight size={17} /></Link>
            <Link className="button secondary" to="/about">ประวัติและรางวัล</Link>
          </div>
          <div className="hero-status"><Radio size={16} /><span>ออกแบบระบบ · ทดลอง · ปรับปรุง</span></div>
        </div>

        <div className="hero-visual">
          <div className="profile-frame">
            <img src={assetUrl('assets/STUDENT_Wutthipat.png')} alt="Wutthipat Sriyangnok" />
            <div className="profile-code">ZUMO_1547</div>
          </div>
          <div className="hero-engineering-caption"><Code2 size={17} aria-hidden="true" /><span>PROJECT FOCUS</span><strong>Embedded · Computer Vision · Web Systems</strong></div>
        </div>
      </section>

      <section className="content-section engineering-cases" aria-labelledby="engineering-cases-title">
        <header className="engineering-cases-heading">
          <div><span className="mono-label">SELECTED ENGINEERING WORK</span><h2 id="engineering-cases-title">จากโจทย์ สู่ระบบที่ทดสอบได้</h2></div>
          <p>สามงานที่แสดงการคิดเป็นระบบ ตั้งแต่โจทย์และบทบาท ไปจนถึงสถาปัตยกรรมกับหลักฐานที่ควรตรวจสอบ</p>
        </header>
        <div className="engineering-case-list">
          {caseStudies.map((study) => {
            const project = study.projectNeedles ? findProject(projects, study.projectNeedles) : null
            return <article className="engineering-case" key={study.number}>
              <div className="engineering-case-lead">
                <span className="engineering-case-number">CASE {study.number}</span>
                {project?.images?.[0] && <img className="engineering-case-image" src={projectImageUrl(project.images[0])} alt={`ภาพผลงาน ${project.name}`} loading="lazy" />}
                <h3>{study.title}</h3>
                <p>{study.context}</p>
                {study.number === '01' && <strong className="engineering-result">137 <span>→</span> 9 <small>ชิ้นที่นับหลังกรอง</small></strong>}
                {project && <Link className="engineering-project-link" to={`/projects/${projectSlug(project)}`}>ดูรูปและรายละเอียดโครงงาน <ArrowRight size={15} /></Link>}
                {!project && study.projectNeedles && <Link className="engineering-project-link" to="/projects">เปิดคลังผลงาน <ArrowRight size={15} /></Link>}
                {study.source && <a className="engineering-project-link" href="https://github.com/zumo1547/WebPortfolioZumo" target="_blank" rel="noopener noreferrer">ดู Source Code บน GitHub <ExternalLink size={14} /></a>}
              </div>
              <div className="engineering-case-detail">
                <section><h4>บทบาทของผม</h4><p>{study.contribution}</p></section>
                <section><h4>ภาพรวมระบบ</h4><div className="engineering-flow" aria-label={`ลำดับระบบ: ${study.architecture.join(' ไปยัง ')}`}>
                  {study.architecture.map((step, index) => <Fragment key={step}><span>{step}</span>{index < study.architecture.length - 1 && <ArrowRight size={15} aria-hidden="true" />}</Fragment>)}
                </div></section>
                <section><h4>การทดสอบ / ผลที่มี</h4><p>{study.validation}</p></section>
                <section className="engineering-next"><h4>ข้อจำกัดและการตรวจสอบ</h4><p>{study.limitations}</p></section>
              </div>
            </article>
          })}
        </div>
      </section>

      <section className="content-section home-discover">
        <div><span className="mono-label">PROJECT ARCHIVE</span><h2>ดูผลงานและหลักฐานเพิ่มเติม</h2><p>{projectsMaintenance && !isAdmin ? 'คลังผลงานกำลังอัปเดต' : projectsLoading ? 'กำลังโหลดข้อมูลผลงาน…' : projectsError ? 'คลังผลงานยังเชื่อมต่อไม่ได้ในขณะนี้' : `มี ${projects.length} รายการในคลังผลงาน`}</p></div>
        <Link className="button" to="/projects"><FolderOpen size={18} /> เปิดคลังผลงาน <ArrowRight size={17} /></Link>
      </section>
    </>
  )
}
