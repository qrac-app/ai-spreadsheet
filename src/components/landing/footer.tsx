export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="container mx-auto px-6 py-8">
        <div className="text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Acc-xcel. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

