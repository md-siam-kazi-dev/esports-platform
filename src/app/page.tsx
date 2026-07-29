import Link from "next/link";
import { Gamepad2, Swords, Users, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="flex-1">
      {/* Hero Section */}
      <section className="py-20 md:py-32">
        <div className="container text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground max-w-3xl mx-auto leading-tight">
            Compete in Free Fire
            <br />
            <span className="text-muted-foreground">Win Real Prizes</span>
          </h1>
          <p className="text-lg text-muted-foreground mt-4 max-w-xl mx-auto">
            Join custom matches, pay entry fees, and get automatically paid out
            based on your performance. The ultimate esports platform for Free
            Fire players.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
            <Link href="/auth/register">
              <Button size="lg" variant="success" className="w-full sm:w-auto">
                Join Free Fire Match Today
              </Button>
            </Link>
            <Link href="/matches">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Browse Matches
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 border-t border-border">
        <div className="container">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground text-center mb-12">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-success text-success-foreground rounded-full flex items-center justify-center mx-auto">
                <Wallet className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold mt-4 text-foreground">
                1. Deposit Funds
              </h3>
              <p className="text-sm text-muted-foreground mt-2">
                Add money to your wallet via bKash, Nagad, or Rocket. Your
                balance is secured and ready for entry fees.
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-success text-success-foreground rounded-full flex items-center justify-center mx-auto">
                <Swords className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold mt-4 text-foreground">
                2. Join a Match
              </h3>
              <p className="text-sm text-muted-foreground mt-2">
                Browse upcoming matches, pay the entry fee, and secure your
                slot. Get room credentials instantly.
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-success text-success-foreground rounded-full flex items-center justify-center mx-auto">
                <Gamepad2 className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold mt-4 text-foreground">
                3. Win & Get Paid
              </h3>
              <p className="text-sm text-muted-foreground mt-2">
                Compete in matches. Top performers get automatically paid out
                based on placement and kills.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Match Cards Preview */}
      <section className="py-16 border-t border-border">
        <div className="container">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground">
              Upcoming Matches
            </h2>
            <Link href="/matches">
              <Button variant="outline">View all</Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {/* Placeholder match cards */}
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="border border-border bg-card rounded-lg p-4 md:p-6"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-1 rounded">
                    SOLO
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Battle Royale
                  </span>
                </div>
                <h3 className="text-base md:text-lg font-semibold text-foreground">
                  Match #{i}
                </h3>
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Entry Fee</span>
                    <span className="tabular-nums font-medium text-foreground">
                      ৳10.00
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Prize Pool</span>
                    <span className="tabular-nums font-medium text-success">
                      ৳50.00
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Slots</span>
                    <span className="tabular-nums text-foreground">
                      0/48
                    </span>
                  </div>
                </div>
                <Link href="/matches" className="block mt-4">
                  <Button variant="success" className="w-full" size="sm">
                    Join Match
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="container text-center text-sm text-muted-foreground">
          <p>&copy; 2024 Free Fire Esports Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}