import Link from 'next/link';
import {ArrowUpRight, Download} from 'lucide-react';
import {notFound} from 'next/navigation';
import {isLocale} from '@/lib/content';
import {launcherInstaller, launcherRepository, launcherSite, launcherSource} from '@/lib/launcher';
import {seoMetadata} from '@/lib/seo';

type Props = {params: Promise<{locale:string}>};

export async function generateMetadata({params}:Props) {
 const {locale}=await params;
 if(!isLocale(locale)) notFound();
 return seoMetadata(locale,'nyvex-launcher');
}

export default async function LauncherPage({params}:Props) {
 const {locale}=await params;
 if(!isLocale(locale)) notFound();
 const ua=locale==='ua';

 return <main className="container rt-release">
  <Link className="back-link" href={`/${locale}/projects/`}>← {ua?'Усі проєкти':'All projects'}</Link>
  <header className="rt-hero">
   <div>
    <p className="eyebrow">Windows x64 · 1.4.0</p>
    <h1>NYVEX Launcher</h1>
    <p>{ua?'Єдина бібліотека для ігор Steam, Epic Games та ігор, доданих вручну. Запускай їх з одного місця і переглядай статистику гри.':'A single Windows library for Steam, Epic Games, and games added manually. Launch them in one place and see when and how long you played.'}</p>
    <div className="detail-actions">
     <a className="button button--light" href={launcherInstaller}>{ua?'Завантажити для Windows':'Download for Windows'}<Download size={18} aria-hidden="true"/></a>
     <a className="button button--outline" href={launcherRepository}>GitHub<ArrowUpRight size={18} aria-hidden="true"/></a>
     <a className="button button--outline" href={launcherSite}>{ua?'Сайт лаунчера':'Launcher website'}<ArrowUpRight size={18} aria-hidden="true"/></a>
     <a className="button button--outline" href={launcherSource}>{ua?'Архів вихідного коду':'Source archive'}<Download size={18} aria-hidden="true"/></a>
    </div>
   </div>
   <img className="rt-mark" src="/launcher/logo.svg" width="160" height="160" alt=""/>
  </header>
  <figure className="launcher-preview">
   <img src="/launcher/preview.png" alt={ua?'Головний екран NYVEX Launcher':'NYVEX Launcher home screen'} width="1260" height="800"/>
   <figcaption>{ua?'Головний екран із прикладом бібліотеки.':'Home screen with a sample library.'}</figcaption>
  </figure>
  <section>
   <h2>{ua?'Що вміє лаунчер':'What it does'}</h2>
   <ul>
    <li>{ua?'Закріплюй ігри на головній сторінці та зберігай особисті нотатки до кожної гри.':'Pin games to the home screen and keep personal notes in each game’s details.'}</li>
    <li>{ua?'Виявляє встановлені ігри Steam та Epic Games. Інші ігри можна додати через EXE або ярлик.':'Finds installed Steam and Epic Games titles. Add other games through an EXE or Windows shortcut.'}</li>
    <li>{ua?'Запускає останню або випадкову гру, підтримує обране, розумні колекції та пошук через Ctrl+K.':'Resume your last game or pick a random one. Use favorites, smart collections, and Ctrl+K quick launch.'}</li>
    <li>{ua?'Показує загальний час у Steam окремо від календаря сеансів NYVEX.':'Shows Steam lifetime hours separately from the NYVEX session calendar.'}</li>
    <li>{ua?'Зберігає профілі запуску для EXE, історію запусків та резервні копії бібліотеки.':'Saves launch profiles for standalone executables, launch history, and portable library backups.'}</li>
   </ul>
  </section>
  <section>
   <h2>{ua?'Як почати':'Getting started'}</h2>
   <ol>
    <li>{ua?'Завантаж інсталятор для Windows x64.':'Download the Windows x64 installer.'}</li>
    <li>{ua?'Після встановлення вибери Scan library або додай гру через Add Game.':'After installation, select Scan library or add a game through Add Game.'}</li>
    <li>{ua?'Натисни Play, а завершені сеанси переглядай у Statistics.':'Select Play, then view completed sessions in Statistics.'}</li>
   </ol>
  </section>
  <section>
   <h2>{ua?'Як це працює':'How it works'}</h2>
   <p>{ua?'Інтерфейс написано на React і TypeScript. Нативний шар Tauri на Rust запускає ігри, читає локальні дані лаунчерів і зберігає бібліотеку в SQLite.':'React and TypeScript power the interface. A native Rust and Tauri layer launches games, reads local launcher data, and stores the library in SQLite.'}</p>
  </section>
 </main>;
}
