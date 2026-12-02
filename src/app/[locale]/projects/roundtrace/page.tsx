import Link from 'next/link';
import {ArrowUpRight} from 'lucide-react';
import {notFound} from 'next/navigation';
import {isLocale} from '@/lib/content';
import {roundTraceDownload, roundTraceStore, roundTraceVersion} from '@/lib/roundtrace';
import {seoMetadata} from '@/lib/seo';

type Props = {params: Promise<{locale:string}>};
export async function generateMetadata({params}:Props) {
  const {locale}=await params;
  if(!isLocale(locale)) notFound();
  return seoMetadata(locale,'roundtrace');
}

export default async function RoundTracePage({params}:Props) {
  const {locale}=await params;
  if(!isLocale(locale)) notFound();
  const ua=locale==='ua';
  return <main className="container rt-release">
    <Link className="back-link" href={`/${locale}/projects/`}>← {ua?'Усі проєкти':'All projects'}</Link>
    <header className="rt-hero">
      <div><p className="eyebrow">NYVEX · Chrome / Brave · Windows</p><h1>RoundTrace</h1>
      <p>{ua?'Переглядай матчі FACEIT за днями. Побач результат сесії у W-L та Elo або вибери карту, щоб перевірити свій вінрейт.':'See your FACEIT matches grouped by day. Check your session’s W-L record and Elo change, or pick a map to see your win rate.'}</p>
      <a className="button button--light" href={roundTraceStore}>
        {ua ? 'Додати в Chrome' : 'Add to Chrome'}
        <ArrowUpRight size={18} aria-hidden="true"/>
      </a>
      </div><img className="rt-mark" src="/roundtrace/logo.svg" width="160" height="160" alt=""/>
    </header>
    <section id="install">
      <h2>{ua ? 'Як встановити RoundTrace' : 'Install RoundTrace'}</h2>
      <h3 className="rt-install-subheading">
        {ua ? 'Встановлення з Chrome Web Store' : 'Install from the Chrome Web Store'}
      </h3>
      <ol>
        <li>
          {ua ? 'У Chrome на комп’ютері відкрий сторінку ' : 'In Chrome on your computer, open '}
          <a className="rt-inline-link" href={roundTraceStore}>RoundTrace by NYVEX</a>
          {ua ? ' у Chrome Web Store.' : ' in the Chrome Web Store.'}
        </li>
        <li>
          {ua ? 'Натисни «Додати в Chrome», переглянь запит на доступ і підтвердь встановлення кнопкою «Додати розширення».' : 'Select Add to Chrome, review the access prompt, then select Add extension.'}
        </li>
        <li>
          {ua ? 'Відкрий FACEIT або онови вже відкриту вкладку. Натисни кнопку R у правому нижньому куті сторінки, щоб відкрити RoundTrace.' : 'Open FACEIT or refresh the tab if it’s already open. Select the R button in the lower-right corner of the page to open RoundTrace.'}
        </li>
      </ol>
      <p>{ua ? 'Переходиш із ZIP-версії? Вимкни розпаковану копію в chrome://extensions перед тим, як встановити версію з магазину.' : 'Switching from the ZIP? Disable the unpacked copy in chrome://extensions before installing the store version.'}</p>
      <h3 className="rt-install-subheading">
        {ua ? 'Ручне встановлення з ZIP' : 'Manual installation from ZIP'} · {roundTraceVersion}
      </h3>
      <ol>
        <li>
          <a className="rt-inline-link" href={roundTraceDownload} download>
            {ua ? 'Завантаж ZIP-архів' : 'Download the ZIP'}
          </a>
          {ua ? ' і розпакуй його в окрему папку RoundTrace. Збережи цю папку після встановлення.' : ' and extract it into a dedicated RoundTrace folder. Keep that folder after installation.'}
        </li>
        <li>
          {ua ? 'Відкрий сторінку розширень. У Chrome введи ' : 'Open the extensions page. In Chrome, enter '}
          <code>chrome://extensions</code>
          {ua ? ', а в Brave — ' : '. In Brave, enter '}
          <code>brave://extensions</code>
          {ua ? '. Увімкни режим розробника (Developer mode).' : '. Turn on Developer mode.'}
        </li>
        <li>{ua ? 'Натисни «Завантажити розпаковане розширення» (Load unpacked) і вибери розпаковану папку, у якій лежить manifest.json.' : 'Choose Load unpacked and select the extracted folder containing manifest.json.'}</li>
        <li>{ua ? 'Відкрий або онови FACEIT. Натисни пісочну кнопку R у правому нижньому куті, щоб відкрити RoundTrace.' : 'Open or reload FACEIT, then select R in the lower-right corner of the page.'}</li>
      </ol>
      <h3 className="rt-install-subheading">{ua ? 'Якщо кнопка R не з’явилася' : 'If the R button is missing'}</h3>
      <p>{ua ? 'На сторінці розширень перевір, чи ввімкнено RoundTrace і чи має він доступ до faceit.com. Потім онови вкладку FACEIT.' : 'On your browser’s extensions page, check that RoundTrace is enabled and has access to faceit.com. Then refresh the FACEIT tab.'}</p>
    </section>

    <section>
      <h2>{ua ? 'Переглядай статистику матчів' : 'Review your match stats'}</h2>
      <ol>
        <li>{ua ? 'Відкрий історію матчів CS2 на FACEIT. RoundTrace згрупує завантажені матчі за датою та підсумує перемоги, поразки й зміну Elo за день. Якщо для одного з матчів Elo недоступне, замість суми буде риска.' : 'Open your CS2 match history on FACEIT. RoundTrace groups loaded matches by date and summarizes wins, losses, and Elo change for each day. If a match is missing its Elo change, the daily total shows a dash.'}</li>
        <li>{ua ? 'Натисни дату, щоб згорнути або розгорнути матчі за цей день.' : 'Select a date to collapse or expand that day’s matches.'}</li>
        <li>{ua ? 'Відкрий R → History і вибери карту, наприклад Mirage. RoundTrace покаже матчі на цій карті та їхній вінрейт. Щоб врахувати попередні матчі, спершу підвантаж їх на FACEIT.' : 'Open R → History and choose a map, such as Mirage. RoundTrace shows the matches on that map and their win rate. Load older matches on FACEIT to include them in the calculation.'}</li>
      </ol>
    </section>

    <section>
      <h2>{ua ? 'Налаштуй розширення' : 'Configure the extension'}</h2>
      <p>{ua ? 'У R → Menu можна окремо ввімкнути автоприйняття матчів і запрошень у групу. Обидва параметри початково вимкнені. Після ввімкнення RoundTrace прийматиме відповідні діалоги FACEIT, які розпізнає.' : 'Open R → Menu to enable Auto-accept matches or Auto-accept party invites. Both settings are off by default. Once enabled, RoundTrace accepts the matching FACEIT prompts it recognizes.'}</p>
      <p>{ua ? 'Щоб змінити мову, відкрий R → Appearance → Language (у російському інтерфейсі — «Вид → Язык») і вибери English або Русский.' : 'To change the interface language, open R → Appearance → Language (Вид → Язык in Russian) and choose English or Русский.'}</p>
    </section>

    <section>
      <h2>{ua ? 'Як оновити RoundTrace' : 'Update RoundTrace'}</h2>
      <p>{ua ? 'Chrome автоматично оновлює версію з Chrome Web Store.' : 'Chrome automatically updates the Chrome Web Store version.'}</p>
      <h3 className="rt-install-subheading">{ua ? 'Оновлення ZIP-версії' : 'Update the ZIP version'}</h3>
      <ol>
        <li>{ua ? 'Завантаж новий архів і розпакуй його в ту саму папку RoundTrace, замінивши старі файли.' : 'Download the new archive and extract it into the existing RoundTrace folder, replacing the old files.'}</li>
        <li>{ua ? 'На сторінці розширень Chrome або Brave знайди RoundTrace й натисни кнопку перезавантаження.' : 'On the Chrome or Brave extensions page, find RoundTrace and select its reload button.'}</li>
        <li>{ua ? 'Онови відкриту вкладку FACEIT.' : 'Refresh your open FACEIT tab.'}</li>
      </ol>
    </section>

    <section id="privacy"><h2>{ua?'Конфіденційність RoundTrace':'RoundTrace privacy'}</h2>
    <p>{ua?'RoundTrace від NYVEX працює на faceit.com і www.faceit.com. Розширення визначає тип відкритої сторінки FACEIT та обробляє в пам’яті вкладки видимі дати матчів, рахунки, карти, бойову статистику й Elo для показу зведень і прогресу рівня.':'RoundTrace by NYVEX runs on faceit.com and www.faceit.com. It uses the current FACEIT page to decide which features apply and processes displayed match dates, scores, maps, combat stats and Elo in tab memory to show summaries and level progress.'}</p>
    <p>{ua?'Мова, розмір панелі, перемикачі та пріоритети вето карт і серверів зберігаються локально у браузері. Налаштування можна змінити у панелі RoundTrace. Видалення розширення очищає їх. NYVEX не отримує ці дані.':'Language, panel size, feature switches and map and server veto priorities are stored locally in the browser. You can change them in the RoundTrace panel. Removing the extension clears them. NYVEX does not receive these data.'}</p>
    <p>{ua?'У версії 0.4.0 автокопіювання записує видиму команду підключення з адресою сервера в буфер обміну, якщо ти ввімкнув цю функцію. Розширення не читає буфер обміну. Увімкнені автоматичні дії використовують елементи інтерфейсу FACEIT. FACEIT обробляє ці дії в поточному сеансі, а підключення може відкрити ігровий клієнт.':'In version 0.4.0, if you enable auto-copy, RoundTrace writes the visible connect command, including the game server address, to your clipboard. It does not read the clipboard. Enabled automatic actions use FACEIT’s controls and are processed by FACEIT in your current session. Connecting may open the game launcher.'}</p>
    <p>{ua?'Розширення не надсилає історію матчів, команди підключення чи налаштування до NYVEX. Розширення не містить реклами або телеметрії.':'The extension does not send match history, connection commands or settings to NYVEX. It contains no ads or telemetry.'}</p>
    <Link className="text-link" href={`/${locale}/contact/`}>{ua?'Зв’язатися з NYVEX':'Contact NYVEX'} ↗</Link></section>
  </main>;
}
