const fs = require('fs');

// Fix ClinicianSidebar
let cs = fs.readFileSync('src/components/ClinicianSidebar.jsx', 'utf8');
cs = cs.replace(
  'border-b border-slate-100">',
  'border-b border-slate-100 dark:border-slate-800">'
);
cs = cs.replace(
  'bg-white rounded-xl flex items-center justify-center border border-teal-100 shadow-sm overflow-hidden',
  'bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center border border-teal-100 dark:border-slate-700 shadow-sm overflow-hidden'
);
cs = cs.replace(
  /text-xl font-black text-slate-900 tracking-tight/g,
  'text-xl font-black text-slate-900 dark:text-white tracking-tight'
);
cs = cs.replace(
  'bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 hover:border-rose-200',
  'bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 hover:border-rose-200'
);
cs = cs.replace(
  'border-b border-slate-50 bg-slate-50/50',
  'border-b border-slate-50 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50'
);
cs = cs.replace(
  'text-[13px] font-bold text-slate-800 truncate',
  'text-[13px] font-bold text-slate-800 dark:text-slate-200 truncate'
);
fs.writeFileSync('src/components/ClinicianSidebar.jsx', cs);

// Fix PatientSidebar
let ps = fs.readFileSync('src/components/PatientSidebar.jsx', 'utf8');
// SidebarItem hover
ps = ps.replace(
  "text-slate-500 hover:bg-slate-50 hover:text-blue-600 hover:border-slate-100'",
  "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-blue-600 hover:border-slate-100 dark:hover:border-slate-700'"
);
// Desktop sidebar
ps = ps.replace(
  'bg-white border-r border-slate-200 hidden xl:flex flex-col fixed inset-y-0 z-50 shadow-lg shadow-slate-200/40',
  'bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 hidden xl:flex flex-col fixed inset-y-0 z-50 shadow-lg shadow-slate-200/40 dark:shadow-black/30'
);
// Collapse button
ps = ps.replace(
  'bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 hover:text-blue-600 shadow-sm z-50',
  'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full flex items-center justify-center text-slate-400 hover:text-blue-600 shadow-sm z-50'
);
// Desktop brand 
ps = ps.replace(
  'bg-white rounded-xl flex items-center justify-center shadow-lg shadow-slate-200/50 border border-slate-100',
  'bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center shadow-lg shadow-slate-200/50 dark:shadow-black/30 border border-slate-100 dark:border-slate-700'
);
ps = ps.replace(
  /text-2xl font-black text-slate-900 tracking-tight/g,
  'text-2xl font-black text-slate-900 dark:text-white tracking-tight'
);
// Mobile drawer
ps = ps.replace(
  'w-[300px] bg-white z-[70] xl:hidden flex flex-col shadow-2xl shadow-slate-900/20 border-r border-slate-100',
  'w-[300px] bg-white dark:bg-slate-900 z-[70] xl:hidden flex flex-col shadow-2xl shadow-slate-900/20 border-r border-slate-100 dark:border-slate-800'
);
// Mobile header
ps = ps.replace(
  'px-5 pt-6 pb-4 border-b border-slate-100',
  'px-5 pt-6 pb-4 border-b border-slate-100 dark:border-slate-800'
);
ps = ps.replace(
  'bg-white rounded-lg flex items-center justify-center border border-slate-100 shadow-sm',
  'bg-white dark:bg-slate-800 rounded-lg flex items-center justify-center border border-slate-100 dark:border-slate-700 shadow-sm'
);
ps = ps.replace(
  /text-xl font-black text-slate-900 tracking-tight/g,
  'text-xl font-black text-slate-900 dark:text-white tracking-tight'
);
ps = ps.replace(
  'bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 hover:border-rose-200',
  'bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 hover:border-rose-200'
);
// Patient profile strip
ps = ps.replace(
  'border-b border-slate-50 bg-slate-50/50',
  'border-b border-slate-50 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50'
);
ps = ps.replace(
  'text-[13px] font-bold text-slate-800 truncate',
  'text-[13px] font-bold text-slate-800 dark:text-slate-200 truncate'
);
// Footer border
ps = ps.replace(
  'border-t border-slate-100 mt-auto',
  'border-t border-slate-100 dark:border-slate-800 mt-auto'
);
// Logout hover
ps = ps.replace(
  "text-rose-500 hover:bg-rose-50 transition-all font-black",
  "text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 transition-all font-black"
);
// Mobile trigger
ps = ps.replace(
  'bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-500 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50/50',
  'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50/50 dark:hover:bg-blue-900/30'
);
// Add import
if (!ps.includes('useTheme')) {
  ps = ps.replace(
    "import { useSidebar } from '@/context/SidebarContext'",
    "import { useSidebar } from '@/context/SidebarContext'\nimport { useTheme } from '@/context/ThemeContext'"
  );
}
fs.writeFileSync('src/components/PatientSidebar.jsx', ps);

// Fix LandingPage - remaining C.darkBlue reference
let lp = fs.readFileSync('src/pages/LandingPage.jsx', 'utf8');
lp = lp.replace(
  /\$\{C\.darkBlue\}/g,
  '#0D2659'
);
lp = lp.replace(
  /\$\{C\.lightBlue\}/g,
  '#40A6F2'
);
lp = lp.replace(
  /\$\{C\.cyan\}/g,
  '#00D9F2'
);
// Convert template literals to regular strings if no more interpolations
lp = lp.replace(
  "style={{ background: `linear-gradient(135deg, #0D2659, #132F5E)` }}",
  "style={{ background: 'linear-gradient(135deg, #0D2659, #132F5E)' }}"
);
fs.writeFileSync('src/pages/LandingPage.jsx', lp);

console.log('Done! Sidebars + LandingPage updated with dark mode.');
