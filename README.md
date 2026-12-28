# เว็บพอร์ตฟอลิโอ Zumo

**เจ้าของผลงาน:** วุฒิภัทร ศรียางนอก (Wutthipat Sriyangnok)<br>
**เว็บไซต์:** [webportfoliozumo.vercel.app](https://webportfoliozumo.vercel.app/)<br>
**แหล่งซอร์สโค้ด:** [github.com/zumo1547/WebPortfolioZumo](https://github.com/zumo1547/WebPortfolioZumo)

เว็บพอร์ตฟอลิโอ Zumo เป็นเว็บไซต์สำหรับนำเสนอประวัติการเรียนรู้ โครงงาน การแข่งขัน และกิจกรรมของวุฒิภัทร ศรียางนอก โดยจัดข้อมูลให้ผู้เข้าชมเปิดดูรายละเอียดผลงานและช่องทางติดต่อได้จากเว็บไซต์เดียว

## ภาพรวมเว็บไซต์

- **หน้าแรก** — แนะนำเจ้าของพอร์ตและพาไปยังผลงานที่คัดเลือกไว้
- **About** — ประวัติ เส้นทางการเรียนรู้ ความสนใจ และรางวัล
- **Projects** — คลังโครงงานและกิจกรรม ค้นหาและกรองตามประเภทได้ แต่ละรายการมีหน้ารายละเอียดและแกลเลอรีของตนเอง
- **Contact** — ช่องทางติดต่อและแบบฟอร์มส่งข้อความ
- **Privacy** — แจ้งแนวทางจัดการข้อมูลที่เกี่ยวข้องกับเว็บไซต์

ผู้เข้าชมใช้เมนูหลักเพื่อเลือกดูเนื้อหา หรือเปิดลิงก์ของผลงานแต่ละชิ้นโดยตรงได้ รายละเอียด รูปภาพ และรางวัลจะแสดงตามข้อมูลของผลงานนั้น

## เริ่มต้นใช้งานเว็บไซต์

1. เปิด [เว็บพอร์ตฟอลิโอ Zumo](https://webportfoliozumo.vercel.app/)
2. เลือก **About** เพื่ออ่านประวัติ หรือ **Projects** เพื่อค้นหาและกรองผลงาน
3. เลือกผลงานเพื่อดูภาพ รายละเอียด รางวัล และลิงก์ที่เกี่ยวข้อง
4. ใช้หน้า **Contact** หากต้องการส่งข้อความหรือเปิดช่องทางติดต่อ

ผู้ดูแลระบบเข้าได้จากหน้า **เข้าสู่ระบบ** ด้วยบัญชีที่ได้รับสิทธิ์ จากนั้นเลือก Dashboard เพื่อจัดการเว็บไซต์ บัญชีทั่วไปจะไม่เห็นหรือใช้ความสามารถของผู้ดูแล

## ระบบสำหรับผู้ดูแล

ผู้ดูแลที่ได้รับสิทธิ์สามารถเข้าสู่ระบบและใช้ Dashboard เพื่อจัดการเนื้อหาเว็บไซต์ได้ ระบบรองรับการเพิ่ม แก้ไข และลบผลงาน การจัดการรูปภาพและลำดับกิจกรรม การเปิดหรือปิดการแสดงคลัง Projects การอ่านและจัดการข้อความติดต่อ ตลอดจนดูแลบัญชีผู้ใช้และประวัติการเปลี่ยนแปลง

การสมัครบัญชีทั่วไปไม่ได้กำหนดสิทธิ์ผู้ดูแลโดยอัตโนมัติ การเข้าถึงหน้า Dashboard และการแก้ไขข้อมูลถูกตรวจสอบจากสิทธิ์ของบัญชี

## สถาปัตยกรรมระบบ

เว็บส่วนหน้าเป็น Single Page Application ที่เขียนด้วย React และ TypeScript การเปลี่ยนหน้าใช้ client-side routing และโหลดหน้าเป็นส่วน ๆ ตามเส้นทางที่เปิด

```mermaid
flowchart LR
    Visitor[ผู้เข้าชม] --> Web[React + TypeScript]
    Admin[ผู้ดูแล] --> Web
    Web --> Auth[Supabase Auth]
    Web --> DB[(PostgreSQL + RLS)]
    Web --> Storage[Project Image Storage]
    Web --> Contact[Contact API]
    Contact --> RPC[ตรวจสอบและจำกัดการส่ง]
    RPC --> DB
```

### ส่วนประกอบและหน้าที่

| ส่วนประกอบ | หน้าที่ |
| --- | --- |
| React, TypeScript, Vite | แสดงหน้าต่าง ๆ จัดการสถานะฝั่งผู้ใช้ และตรวจชนิดข้อมูลระหว่างพัฒนา |
| React Router | จัดเส้นทางหน้าเว็บไซต์และลิงก์ตรงของผลงาน |
| Supabase Auth | จัดการบัญชีผู้ใช้ การเข้าสู่ระบบด้วยอีเมลหรือ Google และการกู้คืนบัญชี |
| PostgreSQL | เก็บข้อมูลโปรไฟล์ ผลงาน การตั้งค่าเว็บไซต์ ข้อความติดต่อ และประวัติการดูแลระบบ |
| Row Level Security (RLS) | กำหนดสิทธิ์อ่านและแก้ไขข้อมูลที่ฐานข้อมูล |
| Supabase Storage | เก็บภาพประกอบผลงาน |
| Contact API | ตรวจสอบคำขอจากแบบฟอร์มและส่งข้อมูลเข้าสู่ระบบจัดเก็บข้อความ |

## โครงสร้างข้อมูล

- `profiles` — ชื่อผู้ใช้และบทบาทของบัญชี
- `projects` — ชื่อ คำอธิบาย รูปภาพ แท็ก ลิงก์ รางวัล และลำดับการแสดงผลงาน
- `site_settings` — สถานะการแสดงคลัง Projects
- `contact_messages` — ข้อความที่ส่งผ่านหน้า Contact
- `admin_activity` — ประวัติการเปลี่ยนแปลงที่เกี่ยวข้องกับการดูแลระบบ
- `contact_rate_limits` — ข้อมูลที่ใช้ควบคุมอัตราการส่งข้อความ

โครงสร้างตาราง นโยบาย RLS และฟังก์ชันฐานข้อมูลที่เกี่ยวข้องอยู่ใน `supabase/schema.sql` และไฟล์ migration ภายใน `supabase/migrations/`

## การจัดการความปลอดภัย

- การตรวจสิทธิ์ไม่ได้อาศัยการซ่อนปุ่มบนหน้าเว็บเพียงอย่างเดียว คำขออ่านหรือแก้ไขข้อมูลถูกจำกัดซ้ำด้วยนโยบาย RLS และฟังก์ชันที่ตรวจบทบาทผู้ดูแล
- เว็บไซต์ฝั่งผู้เข้าชมใช้เฉพาะข้อมูลเชื่อมต่อที่ออกแบบมาสำหรับ client ส่วนข้อมูลรับรองที่มีสิทธิ์สูงต้องอยู่ในระบบฝั่งเซิร์ฟเวอร์และไม่ควรอยู่ในซอร์สโค้ดหรือ Git history
- แบบฟอร์ม Contact ตรวจรูปแบบและความยาวข้อมูล ตรวจ origin และมีมาตรการลดสแปมกับจำกัดอัตราการส่ง
- การอ่านภาพในคลัง Projects ถูกเปิดให้สาธารณะตามหน้าที่ของเว็บไซต์ ส่วนการอัปโหลด แก้ไข และลบภาพจำกัดไว้สำหรับผู้ดูแล
- รูปภาพและเนื้อหาที่ส่งไปยังเบราว์เซอร์เป็นข้อมูลสาธารณะ ผู้ใช้สามารถบันทึกภาพหรือจับภาพหน้าจอได้ เว็บไซต์จึงไม่อ้างว่าสามารถป้องกันการคัดลอกหรือการจับภาพหน้าจอได้อย่างสมบูรณ์
- ไฟล์ environment จริงถูกละเว้นจาก Git ส่วน `.env.example` เป็นแม่แบบที่มีเพียงค่าตัวอย่าง ไม่ใช่ credential สำหรับใช้งานจริง

## เทคโนโลยี

React 19 · TypeScript · Vite · React Router · Supabase · PostgreSQL · Supabase Storage · Vercel Functions · Lucide React

## ใบอนุญาต

ซอร์สโค้ดและเอกสารที่เจ้าของโครงการจัดทำเผยแพร่ภายใต้ MIT License ดูรายละเอียดใน [`LICENSE`](LICENSE) ภาพถ่ายส่วนบุคคล ตราสัญลักษณ์ ใบประกาศ และสื่อของบุคคลหรือหน่วยงานอื่นไม่รวมอยู่ในการอนุญาตนี้ เว้นแต่มีการระบุไว้เป็นอย่างอื่น

---

# Zumo Web Portfolio

**Portfolio owner:** Wutthipat Sriyangnok (วุฒิภัทร ศรียางนอก)<br>
**Website:** [webportfoliozumo.vercel.app](https://webportfoliozumo.vercel.app/)<br>
**Source repository:** [github.com/zumo1547/WebPortfolioZumo](https://github.com/zumo1547/WebPortfolioZumo)

Zumo Web Portfolio presents Wutthipat Sriyangnok’s education, projects, competitions, and activities. Visitors can review project details and contact information through one public website.

## Website overview

- **Home** — introduces the portfolio owner and selected work.
- **About** — describes education, learning experience, areas of interest, and awards.
- **Projects** — provides a searchable, filterable archive of projects and activities. Each item has a detail view and image gallery.
- **Contact** — provides contact channels and a message form.
- **Privacy** — explains how information related to the website is handled.

Visitors can browse through the primary navigation or open a project using its direct link. Project descriptions, images, and awards are shown with the corresponding work.

## Using the website

1. Open the [Zumo Web Portfolio](https://webportfoliozumo.vercel.app/).
2. Select **About** to read the portfolio owner’s background, or **Projects** to search and filter the work archive.
3. Open a project to review its images, description, awards, and related links.
4. Use **Contact** to send a message or access the listed contact channels.

Authorized administrators can sign in with an approved account and open the Dashboard. Standard accounts do not have administrator access.

## Administrator features

Authorized administrators can sign in and use the Dashboard to maintain site content. It supports creating, editing, and deleting projects; managing project images and activity order; controlling public access to the Projects archive; reviewing contact messages; managing user roles; and reviewing administrative activity.

Registering a standard account does not grant administrator privileges. Access to the Dashboard and protected operations is checked against the account’s role.

## System architecture

The frontend is a React and TypeScript single-page application. Client-side routing selects the page, and route-level code splitting loads page modules as needed.

```mermaid
flowchart LR
    Visitor[Visitor] --> Web[React + TypeScript]
    Admin[Administrator] --> Web
    Web --> Auth[Supabase Auth]
    Web --> DB[(PostgreSQL + RLS)]
    Web --> Storage[Project Image Storage]
    Web --> Contact[Contact API]
    Contact --> RPC[Validation and rate limiting]
    RPC --> DB
```

### Components and responsibilities

| Component | Responsibility |
| --- | --- |
| React, TypeScript, Vite | Renders the site, manages frontend state, and provides static type checking during development. |
| React Router | Handles website routes and direct links to individual projects. |
| Supabase Auth | Manages user accounts, email or Google sign-in, and account recovery. |
| PostgreSQL | Stores profiles, projects, site settings, contact messages, and administrative activity. |
| Row Level Security (RLS) | Enforces data access rules at the database layer. |
| Supabase Storage | Stores project images. |
| Contact API | Validates contact form requests and passes accepted messages to the storage workflow. |

## Data model

- `profiles` — account names and roles
- `projects` — project names, descriptions, images, tags, links, awards, and display order
- `site_settings` — public availability of the Projects archive
- `contact_messages` — messages submitted through the Contact page
- `admin_activity` — administrative change history
- `contact_rate_limits` — data used to limit message submission rates

Table definitions, RLS policies, and related database functions are in `supabase/schema.sql` and the migration files under `supabase/migrations/`.

## Security model

- Data access is not protected only by hiding controls in the frontend. Row Level Security policies and database functions enforce administrator permissions at the data layer.
- The public website uses only client-safe connection information. High-privilege credentials belong in server-side configuration and must not be committed to source control or Git history.
- The Contact form validates request origin and input length and applies anti-spam checks and submission rate limits.
- Project images are publicly readable by design. Uploading, updating, and deleting images is restricted to administrators.
- Images and content delivered to a browser are public resources. Visitors can save images or capture the screen; the website does not claim to fully prevent copying or screenshots.
- Real environment files are excluded from Git. `.env.example` is a template containing sample values, not production credentials.

## Technology

React 19 · TypeScript · Vite · React Router · Supabase · PostgreSQL · Supabase Storage · Vercel Functions · Lucide React

## License

Source code and documentation authored for this project are released under the MIT License. See [`LICENSE`](LICENSE) for the complete terms. Personal photographs, logos, certificates, and materials belonging to other people or organizations are not covered unless explicitly stated.
