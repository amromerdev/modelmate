import type { Metadata } from "next"
import Link from "next/link"
import { Brain, Database, LineChart, Layers, Users, ArrowLeft, GitMerge, Bot } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "About ModelMate",
  description: "Learn more about the ModelMate machine learning platform",
}

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="mb-8">
        <Link href="/dashboard">
          <Button variant="ghost" className="mb-4 pl-0 flex items-center gap-2">
            <ArrowLeft size={16} />
            Back to Dashboard
          </Button>
        </Link>
        <h1 className="text-4xl font-bold mb-2">About ModelMate</h1>
        <p className="text-xl text-muted-foreground">Simplifying machine learning for everyone</p>
      </div>

      <div className="space-y-12">
        {/* Introduction */}
        <section>
          <p className="text-lg leading-relaxed">
            ModelMate is a web-based machine learning platform designed to make ML accessible, intuitive, and powerful.
            Our platform bridges the gap between complex ML algorithms and practical applications, enabling users of all
            skill levels to harness the power of machine learning without extensive coding knowledge.
          </p>
        </section>

        {/* Features */}
        <section>
          <h2 className="text-2xl font-semibold mb-6">Key Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FeatureCard
              icon={<Database className="h-8 w-8 text-primary" />}
              title="Curated Datasets"
              description="Access a wide range of pre-processed datasets ready for model training and experimentation."
            />
            <FeatureCard
              icon={<Layers className="h-8 w-8 text-primary" />}
              title="Preprocessing Tools"
              description="Clean and transform your data with intuitive preprocessing tools designed for efficiency."
            />
            <FeatureCard
              icon={<Brain className="h-8 w-8 text-primary" />}
              title="Model Training"
              description="Train various ML models with just a few clicks, from decision trees to neural networks."
            />
            <FeatureCard
              icon={<LineChart className="h-8 w-8 text-primary" />}
              title="Evaluation Metrics"
              description="Visualize and understand model performance with comprehensive evaluation metrics."
            />
            <FeatureCard
              icon={<GitMerge className="h-8 w-8 text-primary" />}
              title="AutoML Capabilities"
              description="Let our platform automatically find the best model for your data using advanced optimization."
            />
            <FeatureCard
              icon={<Bot className="h-8 w-8 text-primary" />}
              title="ML Assistant"
              description="Get guidance and answers to your ML questions with our integrated chat assistant."
            />
          </div>
        </section>

        {/* Technology */}
        <section>
          <h2 className="text-2xl font-semibold mb-6">Our Technology</h2>
          <div className="bg-muted rounded-lg p-6">
            <p className="mb-4">ModelMate is built on a modern technology stack:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>Frontend:</strong> React with Next.js for a responsive and interactive user experience
              </li>
              <li>
                <strong>Backend:</strong> Flask API powering our machine learning operations
              </li>
              <li>
                <strong>Database:</strong> PostgreSQL for efficient data management
              </li>
              <li>
                <strong>ML Libraries:</strong> Scikit-learn, TensorFlow, and PyTorch for robust model training
              </li>
              <li>
                <strong>Visualization:</strong> Interactive charts and graphs for intuitive data exploration
              </li>
            </ul>
          </div>
        </section>

        {/* Team */}
        <section>
          <h2 className="text-2xl font-semibold mb-6">Our Team</h2>
          <p className="mb-6">
            ModelMate was created by a team of data scientists, ML engineers, and UX designers passionate about
            democratizing machine learning. We believe that powerful ML tools should be accessible to everyone,
            regardless of their technical background.
          </p>
          <div className="flex justify-center">
            <Users className="h-24 w-24 text-muted-foreground" />
          </div>
        </section>

        {/* Mission */}
        <section className="bg-primary/5 rounded-lg p-8 text-center">
          <h2 className="text-2xl font-semibold mb-4">Our Mission</h2>
          <p className="text-lg italic">
            "To empower individuals and organizations with accessible machine learning tools that drive innovation and
            solve real-world problems."
          </p>
        </section>

        {/* CTA */}
        <section className="text-center pt-8">
          <h2 className="text-2xl font-semibold mb-6">Ready to get started?</h2>
          <div className="flex gap-4 justify-center">
            <Link href="/dashboard">
              <Button size="lg">Go to Dashboard</Button>
            </Link>
            <Link href="/documentation">
              <Button variant="outline" size="lg">
                Read the Docs
              </Button>
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}

function FeatureCard({ icon, title, description }) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex flex-col items-center text-center sm:flex-row sm:text-left sm:items-start gap-4">
          <div className="flex-shrink-0">{icon}</div>
          <div>
            <h3 className="text-lg font-medium mb-2">{title}</h3>
            <p className="text-muted-foreground">{description}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
