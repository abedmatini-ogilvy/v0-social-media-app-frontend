"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from "next/link";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Loader2 } from "lucide-react";
import Image from "next/image";
import { useAuth } from "@/components/auth-provider";

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading } = useAuth();

  // Member form state
  const [memberEmail, setMemberEmail] = useState("");
  const [memberPassword, setMemberPassword] = useState("");
  const [memberError, setMemberError] = useState("");

  // Agent form state
  const [agentEmail, setAgentEmail] = useState("");
  const [agentPassword, setAgentPassword] = useState("");
  const [agentError, setAgentError] = useState("");

  const handleMemberLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setMemberError("");

    if (!memberEmail.trim() || !memberPassword.trim()) {
      setMemberError("Please fill in all fields");
      return;
    }

    const success = await login(memberEmail, memberPassword);
    if (success) {
      router.push("/");
    }
  };

  const handleAgentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAgentError("");

    if (!agentEmail.trim() || !agentPassword.trim()) {
      setAgentError("Please fill in all fields");
      return;
    }

    const success = await login(agentEmail, agentPassword);
    if (success) {
      router.push("/");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F0F2F5] p-4">
      <Link
        href="/"
        className="absolute top-4 left-4 flex items-center text-emerald-700 hover:text-emerald-900"
      >
        <ArrowLeft className="h-4 w-4 mr-1" />
        <span>Back to Home</span>
      </Link>

      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <Link href="/" className="inline-block">
            <Image
              src="/logo.png"
              alt="Logo"
              width={200}
              height={50}
              className="h-12 w-auto mx-auto"
              priority
            />
          </Link>
          <p className="text-gray-500 mt-2">Welcome back</p>
        </div>

        <Tabs defaultValue="member" className="w-full">
          <TabsList className="grid grid-cols-2 mb-6">
            <TabsTrigger
              value="member"
              className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
            >
              Member
            </TabsTrigger>
            <TabsTrigger
              value="agent"
              className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
            >
              Agent
            </TabsTrigger>
          </TabsList>

          <TabsContent value="member">
            <Card className="border-emerald-100 shadow-lg">
              <form onSubmit={handleMemberLogin}>
                <CardHeader>
                  <CardTitle>Member Login</CardTitle>
                  <CardDescription>
                    Enter your credentials to access your account
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {memberError && (
                    <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md border border-red-200">
                      {memberError}
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      className="border-emerald-200"
                      value={memberEmail}
                      onChange={(e) => setMemberEmail(e.target.value)}
                      disabled={isLoading}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password">Password</Label>
                      <Link
                        href="/forgot-password"
                        className="text-xs text-emerald-700 hover:text-emerald-900"
                      >
                        Forgot password?
                      </Link>
                    </div>
                    <Input
                      id="password"
                      type="password"
                      placeholder="Enter your password"
                      className="border-emerald-200"
                      value={memberPassword}
                      onChange={(e) => setMemberPassword(e.target.value)}
                      disabled={isLoading}
                      required
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="remember" />
                    <Label htmlFor="remember" className="text-sm font-normal">
                      Remember me for 30 days
                    </Label>
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col space-y-4">
                  <Button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-700"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Logging in...
                      </>
                    ) : (
                      "Login"
                    )}
                  </Button>
                  <div className="text-center text-sm">
                    Don&apos;t have an account?{" "}
                    <Link
                      href="/signup"
                      className="text-emerald-700 hover:text-emerald-900 font-medium"
                    >
                      Sign up
                    </Link>
                  </div>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>

          <TabsContent value="agent">
            <Card className="border-emerald-100 shadow-lg">
              <form onSubmit={handleAgentLogin}>
                <CardHeader>
                  <CardTitle>Real Estate Agent Login</CardTitle>
                  <CardDescription>
                    Login for real estate professionals
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {agentError && (
                    <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md border border-red-200">
                      {agentError}
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="agent-email">Email</Label>
                    <Input
                      id="agent-email"
                      type="email"
                      placeholder="Enter your email"
                      className="border-emerald-200"
                      value={agentEmail}
                      onChange={(e) => setAgentEmail(e.target.value)}
                      disabled={isLoading}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="agent-password">Password</Label>
                      <Link
                        href="/forgot-password"
                        className="text-xs text-emerald-700 hover:text-emerald-900"
                      >
                        Forgot password?
                      </Link>
                    </div>
                    <Input
                      id="agent-password"
                      type="password"
                      placeholder="Enter your password"
                      className="border-emerald-200"
                      value={agentPassword}
                      onChange={(e) => setAgentPassword(e.target.value)}
                      disabled={isLoading}
                      required
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id="agent-remember" />
                    <Label
                      htmlFor="agent-remember"
                      className="text-sm font-normal"
                    >
                      Remember me for 30 days
                    </Label>
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col space-y-4">
                  <Button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-700"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Logging in...
                      </>
                    ) : (
                      "Login"
                    )}
                  </Button>
                  <div className="text-center text-sm">
                    Need an agent account?{" "}
                    <Link
                      href="/signup"
                      className="text-emerald-700 hover:text-emerald-900 font-medium"
                    >
                      Sign up
                    </Link>
                  </div>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
