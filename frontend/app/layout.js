import './globals.css';

export const metadata = {
  title: 'EduManage | Student Management',
  description: 'Education administration dashboard'
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
