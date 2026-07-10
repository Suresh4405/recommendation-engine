export default function Footer() {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-muted sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} Shop. All rights reserved.</p>
        <div className="flex gap-6">
          <a href="#" className="hover:text-ink">About</a>
          <a href="#" className="hover:text-ink">Contact</a>
          <a href="#" className="hover:text-ink">Terms</a>
          <a href="#" className="hover:text-ink">Privacy</a>
        </div>
      </div>
    </footer>
  );
}
