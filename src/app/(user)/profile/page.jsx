import React from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

export default function ProfilePage() {
  return (
    <div className="py-12 px-4 max-w-4xl mx-auto w-full sm:px-6 lg:px-8 flex-1">
      <div className="border-b border-neutral-100 pb-6 mb-8">
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Profile</h1>
        <p className="text-neutral-500 text-sm mt-1">Manage your customer account and shipping addresses.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Navigation Sidebar */}
        <div className="flex flex-col gap-2">
          <button className="text-left px-4 py-2.5 rounded-xl font-medium text-sm bg-primary-50 text-primary-700">
            Account Details
          </button>
          <button className="text-left px-4 py-2.5 rounded-xl font-medium text-sm text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900 transition-colors">
            Shipping Addresses
          </button>
          <button className="text-left px-4 py-2.5 rounded-xl font-medium text-sm text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900 transition-colors">
            Security Settings
          </button>
        </div>

        {/* Profile Details Form Card */}
        <div className="md:col-span-2">
          <Card className="flex flex-col gap-6">
            <h3 className="text-lg font-bold text-neutral-800">Personal Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="First Name" placeholder="John" defaultValue="John" />
              <Input label="Last Name" placeholder="Doe" defaultValue="Doe" />
              <Input label="Email Address" type="email" placeholder="john.doe@example.com" defaultValue="john.doe@example.com" disabled />
              <Input label="Phone Number" placeholder="+1 (555) 000-0000" defaultValue="+1 (555) 000-0000" />
            </div>
            
            <div className="flex justify-end gap-3 border-t border-neutral-50 pt-4 mt-2">
              <Button variant="outline">Cancel</Button>
              <Button variant="primary">Save Changes</Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
