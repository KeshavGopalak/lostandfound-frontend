const _jsxFileName = "";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/hooks/use-toast";
import { getBackendUrl } from "@/lib/backendUrl";

const backend = getBackendUrl();


export function ReportItem() {
  const navigate = useNavigate();
  const auth = useAuth();
  const [formData, setFormData] = useState({
    itemName: "",
    category: "",
    description: "",
    locationFound: "",
    dateFound: "",
    photo: null,
    contactName: "",
    contactEmail: "",
    contactPhone: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!auth.isAuthenticated) {
      toast({ title: "Sign in first", description: "Sign in before reporting something you've found." });
      navigate("/signin");
    }
  }, [auth.isAuthenticated, navigate]);

  const categories = [
    "Books",
    "Electronics",
    "Clothing",
    "Accessories",
    "Jewelry",
    "Documents",
    "Sports Equipment",
    "Other",
  ];

  const handleInputChange = (
    e
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFormData((prev) => ({
        ...prev,
        photo: e.target.files[0],
      }));
    }
  };

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!auth.isAuthenticated) {
      toast({ title: "Sign in first", description: "Sign in before reporting something you've found." });
      navigate("/signin");
      return;
    }
    // client-side validation
    const newErrors = {};
    if (!formData.itemName) newErrors.itemName = "Add an item name.";
    if (!formData.category) newErrors.category = "Choose a category.";
    if (!formData.description) newErrors.description = "Add a short description.";
    if (!formData.locationFound) newErrors.locationFound = "Tell us where you found it.";
    if (!formData.dateFound) newErrors.dateFound = "Choose the date you found it.";
    if (!formData.photo) newErrors.photo = "Add a photo.";
    if (!formData.contactName) newErrors.contactName = "Enter your name.";
    if (!formData.contactEmail) newErrors.contactEmail = "Enter your email.";
    if (!formData.contactPhone) newErrors.contactPhone = "Enter your phone number.";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    (async () => {
      try {
        let photoString = "";
        if (formData.photo) {
          photoString = await fileToBase64(formData.photo);
        }

        const payload = {
          ItemName: formData.itemName,
          category: formData.category,
          description: formData.description,
          location: formData.locationFound,
          dateFound: formData.dateFound,
          photo: photoString,
          nameOfFinder: formData.contactName,
          emailOfFinder: formData.contactEmail,
          phonenunmberOfFinder: formData.contactPhone,
        };

        const res = await fetch(`${backend}/users/report`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          // server-side validation errors
          if (data && data.errors) {
            setErrors(data.errors);
            return;
          }
          console.error('Server error', data);
          return;
        }
        console.log("Success:", data);
      } catch (error) {
        console.error("Error:", error);
      }
    })();
    // Here you would typically send the data to your backend
    console.log("Form submitted:", formData);
    setSubmitted(true);
    setTimeout(() => {
      navigate("/browse");
    }, 2000);
  };

  if (submitted) {
    return (
      React.createElement('div', { className: "min-h-screen flex items-center justify-center pt-24 pb-16"     , __self: this, __source: {fileName: _jsxFileName, lineNumber: 80}}
        , React.createElement(motion.div, {
          initial: { opacity: 0, scale: 0.9 },
          animate: { opacity: 1, scale: 1 },
          className: "text-center", __self: this, __source: {fileName: _jsxFileName, lineNumber: 81}}

          , React.createElement('div', { className: "mb-4 flex justify-center"  , __self: this, __source: {fileName: _jsxFileName, lineNumber: 86}}
            , React.createElement('div', { className: "h-16 w-16 rounded-full bg-green-100 flex items-center justify-center"      , __self: this, __source: {fileName: _jsxFileName, lineNumber: 87}}
              , React.createElement('span', { className: "text-3xl", __self: this, __source: {fileName: _jsxFileName, lineNumber: 88}}, "✓")
            )
          )
          , React.createElement('h2', { className: "text-3xl font-bold text-foreground mb-2"   , __self: this, __source: {fileName: _jsxFileName, lineNumber: 91}}, "Thanks for taking the time to report this."

          )
          , React.createElement('p', { className: "text-muted-foreground mb-6" , __self: this, __source: {fileName: _jsxFileName, lineNumber: 94}}, "You can check the listings to see whether it appears."

          )
          , React.createElement('p', { className: "text-sm text-muted-foreground" , __self: this, __source: {fileName: _jsxFileName, lineNumber: 97}}, "Taking you to the listings..."

          )
        )
      )
    );
  }

  return (
    React.createElement('div', { className: "min-h-screen bg-background pt-24 pb-16"   , __self: this, __source: {fileName: _jsxFileName, lineNumber: 106}}
      , React.createElement('div', { className: "mx-auto max-w-2xl px-4 sm:px-6 lg:px-8"    , __self: this, __source: {fileName: _jsxFileName, lineNumber: 107}}
        /* Back Button */
        , React.createElement(Button, {
          variant: "ghost",
          className: "mb-8 group" ,
          onClick: () => navigate("/"), __self: this, __source: {fileName: _jsxFileName, lineNumber: 109}}

          , React.createElement(ArrowLeft, { className: "h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform"    , __self: this, __source: {fileName: _jsxFileName, lineNumber: 114}} ), "Back home"

        )

        /* Header */
        , React.createElement(motion.div, {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          className: "mb-8", __self: this, __source: {fileName: _jsxFileName, lineNumber: 119}}

          , React.createElement('h1', { className: "text-4xl font-bold text-foreground mb-3"   , __self: this, __source: {fileName: _jsxFileName, lineNumber: 124}}, "Report a found item"

          )
          , React.createElement('p', { className: "text-lg text-muted-foreground" , __self: this, __source: {fileName: _jsxFileName, lineNumber: 127}}, "Tell us what you found, and where and when you found it. Staff check every report before listing it."

          )
        )

        /* Form Card */
        , React.createElement(motion.div, {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { delay: 0.1 }, __self: this, __source: {fileName: _jsxFileName, lineNumber: 133}}

          , React.createElement(Card, { className: "p-8 border border-border"  , __self: this, __source: {fileName: _jsxFileName, lineNumber: 138}}
            , React.createElement('form', { onSubmit: handleSubmit, className: "space-y-6", __self: this, __source: {fileName: _jsxFileName, lineNumber: 139}}
              /* Item Information Section */
              , React.createElement('div', {__self: this, __source: {fileName: _jsxFileName, lineNumber: 141}}
                , React.createElement('h2', { className: "text-xl font-semibold text-foreground mb-4"   , __self: this, __source: {fileName: _jsxFileName, lineNumber: 142}}, "Item details"

                )
                , React.createElement('div', { className: "space-y-4", __self: this, __source: {fileName: _jsxFileName, lineNumber: 145}}
                  /* Item Name */
                  , React.createElement('div', {__self: this, __source: {fileName: _jsxFileName, lineNumber: 147}}
                    , React.createElement('label', { className: "block text-sm font-medium text-foreground mb-2"    , __self: this, __source: {fileName: _jsxFileName, lineNumber: 148}}, "Item name *"

                    )
                    , React.createElement(Input, {
                      type: "text",
                      name: "itemName",
                      value: formData.itemName,
                      onChange: handleInputChange,
                      placeholder: "e.g. Blue backpack, black wallet"    ,
                        required: true,
                      className: "w-full", __self: this, __source: {fileName: _jsxFileName, lineNumber: 151}}
                    )
                      , errors.itemName && React.createElement('p', { className: "text-sm text-red-600 mt-1" }, errors.itemName)
                  )

                  /* Category */
                  , React.createElement('div', {__self: this, __source: {fileName: _jsxFileName, lineNumber: 163}}
                    , React.createElement('label', { className: "block text-sm font-medium text-foreground mb-2"    , __self: this, __source: {fileName: _jsxFileName, lineNumber: 164}}, "Category *"

                    )
                    , React.createElement('select', {
                      name: "category",
                      value: formData.category,
                      onChange: handleInputChange,
                      required: true,
                      className: "w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"       , __self: this, __source: {fileName: _jsxFileName, lineNumber: 167}}

                      , categories.map((cat) => (
                        React.createElement('option', { key: cat, value: cat.toLowerCase(), __self: this, __source: {fileName: _jsxFileName, lineNumber: 175}}
                          , cat
                        )
                      ))
                    )
                    , errors.category && React.createElement('p', { className: "text-sm text-red-600 mt-1" }, errors.category)
                  )

                  /* Description */
                  , React.createElement('div', {__self: this, __source: {fileName: _jsxFileName, lineNumber: 183}}
                    , React.createElement('label', { className: "block text-sm font-medium text-foreground mb-2"    , __self: this, __source: {fileName: _jsxFileName, lineNumber: 184}}, "Description *"

                    )
                    , React.createElement(Textarea, {
                      name: "description",
                      value: formData.description,
                      onChange: handleInputChange,
                      placeholder: "Give a general description, such as its color or brand. Save private details for the claim."           ,
                      required: true,
                      rows: 4,
                      className: "w-full", __self: this, __source: {fileName: _jsxFileName, lineNumber: 187}}
                    )
                    , errors.description && React.createElement('p', { className: "text-sm text-red-600 mt-1" }, errors.description)
                  )

                  /* Location Found */
                  , React.createElement('div', {__self: this, __source: {fileName: _jsxFileName, lineNumber: 199}}
                    , React.createElement('label', { className: "block text-sm font-medium text-foreground mb-2"    , __self: this, __source: {fileName: _jsxFileName, lineNumber: 200}}, "Where did you find it? *"

                    )
                    , React.createElement(Input, {
                      type: "text",
                      name: "locationFound",
                      value: formData.locationFound,
                      onChange: handleInputChange,
                      placeholder: "e.g. Library, cafeteria, near Room 201"      ,
                      required: true,
                      className: "w-full", __self: this, __source: {fileName: _jsxFileName, lineNumber: 203}}
                    )
                    , errors.locationFound && React.createElement('p', { className: "text-sm text-red-600 mt-1" }, errors.locationFound)
                  )

                  /* Date Found */
                  , React.createElement('div', {__self: this, __source: {fileName: _jsxFileName, lineNumber: 215}}
                    , React.createElement('label', { className: "block text-sm font-medium text-foreground mb-2"    , __self: this, __source: {fileName: _jsxFileName, lineNumber: 216}}, "Date found *"

                    )
                    , React.createElement(Input, {
                      type: "date",
                      name: "dateFound",
                      value: formData.dateFound,
                      onChange: handleInputChange,
                      required: true,
                      className: "w-full", __self: this, __source: {fileName: _jsxFileName, lineNumber: 219}}
                    )
                    , errors.dateFound && React.createElement('p', { className: "text-sm text-red-600 mt-1" }, errors.dateFound)
                  )

                  /* Photo Upload */
                  , React.createElement('div', {__self: this, __source: {fileName: _jsxFileName, lineNumber: 230}}
                    , React.createElement('label', { className: "block text-sm font-medium text-foreground mb-2"    , __self: this, __source: {fileName: _jsxFileName, lineNumber: 231}}, "Photo *"

                    )
                    , React.createElement('div', { className: "border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary transition-colors"       , __self: this, __source: {fileName: _jsxFileName, lineNumber: 234}}
                      , React.createElement(Upload, { className: "h-8 w-8 mx-auto text-muted-foreground mb-2"    , __self: this, __source: {fileName: _jsxFileName, lineNumber: 235}} )
                      , React.createElement('input', {
                        type: "file",
                        name: "photo",
                        onChange: handleFileChange,
                        accept: "image/*",
                        className: "hidden",
                        id: "photo-upload", __self: this, __source: {fileName: _jsxFileName, lineNumber: 236}}
                      )
                      , React.createElement('label', {
                        htmlFor: "photo-upload",
                        className: "cursor-pointer text-sm text-muted-foreground"  , __self: this, __source: {fileName: _jsxFileName, lineNumber: 244}}
, "Click to choose a photo"

                        , React.createElement('br', {__self: this, __source: {fileName: _jsxFileName, lineNumber: 249}} )
                        , React.createElement('span', { className: "text-xs", __self: this, __source: {fileName: _jsxFileName, lineNumber: 250}}, "Choose an image file"     )
                      )
                      , formData.photo && (
                        React.createElement('p', { className: "mt-2 text-sm text-green-600"  , __self: this, __source: {fileName: _jsxFileName, lineNumber: 253}}, "✓ "
                           , formData.photo.name
                        )
                      )
                    )
                  )
                )
              )

              /* Contact Information Section */
              , React.createElement('div', { className: "border-t border-border pt-6"  , __self: this, __source: {fileName: _jsxFileName, lineNumber: 263}}
                , React.createElement('h2', { className: "text-xl font-semibold text-foreground mb-4"   , __self: this, __source: {fileName: _jsxFileName, lineNumber: 264}}, "Your contact details"

                )
                , React.createElement('div', { className: "space-y-4", __self: this, __source: {fileName: _jsxFileName, lineNumber: 267}}
                  /* Contact Name */
                  , React.createElement('div', {__self: this, __source: {fileName: _jsxFileName, lineNumber: 269}}
                    , React.createElement('label', { className: "block text-sm font-medium text-foreground mb-2"    , __self: this, __source: {fileName: _jsxFileName, lineNumber: 270}}, "Your name *"

                    )
                    , React.createElement(Input, {
                      type: "text",
                      name: "contactName",
                      value: formData.contactName,
                      onChange: handleInputChange,
                      placeholder: "Your full name"  ,
                      required: true,
                      className: "w-full", __self: this, __source: {fileName: _jsxFileName, lineNumber: 273}}
                    )
                    , errors.contactName && React.createElement('p', { className: "text-sm text-red-600 mt-1" }, errors.contactName)
                  )

                  /* Contact Email */
                  , React.createElement('div', {__self: this, __source: {fileName: _jsxFileName, lineNumber: 285}}
                    , React.createElement('label', { className: "block text-sm font-medium text-foreground mb-2"    , __self: this, __source: {fileName: _jsxFileName, lineNumber: 286}}, "Email address *"

                    )
                    , React.createElement(Input, {
                      type: "email",
                      name: "contactEmail",
                      value: formData.contactEmail,
                      onChange: handleInputChange,
                      placeholder: "you@example.com",
                      required: true,
                      className: "w-full", __self: this, __source: {fileName: _jsxFileName, lineNumber: 289}}
                    )
                    , errors.contactEmail && React.createElement('p', { className: "text-sm text-red-600 mt-1" }, errors.contactEmail)
                  )

                  /* Contact Phone */
                  , React.createElement('div', {__self: this, __source: {fileName: _jsxFileName, lineNumber: 301}}
                    , React.createElement('label', { className: "block text-sm font-medium text-foreground mb-2"    , __self: this, __source: {fileName: _jsxFileName, lineNumber: 302}}, "Phone number *"

                    )
                    , React.createElement(Input, {
                      type: "tel",
                      name: "contactPhone",
                      value: formData.contactPhone,
                      onChange: handleInputChange,
                      placeholder: "(555) 123-4567" ,
                      required: true,
                      className: "w-full", __self: this, __source: {fileName: _jsxFileName, lineNumber: 305}}
                    )
                    , errors.contactPhone && React.createElement('p', { className: "text-sm text-red-600 mt-1" }, errors.contactPhone)
                  )
                )
              )

              /* Submit Button */
              , React.createElement('div', { className: "flex gap-4 pt-6"  , __self: this, __source: {fileName: _jsxFileName, lineNumber: 319}}
                , React.createElement(Button, {
                  type: "submit",
                  variant: "premium",
                  size: "lg",
                  className: "flex-1", __self: this, __source: {fileName: _jsxFileName, lineNumber: 320}}
, "Send report"

                )
                , React.createElement(Button, {
                  type: "button",
                  variant: "outline",
                  size: "lg",
                  onClick: () => navigate("/"), __self: this, __source: {fileName: _jsxFileName, lineNumber: 328}}
, "Cancel"

                )
              )
            )
          )
        )

        /* Info Box */
        , React.createElement(motion.div, {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { delay: 0.2 },
          className: "mt-8 p-4 bg-secondary border border-border rounded-sm"       , __self: this, __source: {fileName: _jsxFileName, lineNumber: 342}}

          , React.createElement('p', { className: "text-sm text-foreground"  , __self: this, __source: {fileName: _jsxFileName, lineNumber: 348}}
            , React.createElement('span', { className: "font-semibold", __self: this, __source: {fileName: _jsxFileName, lineNumber: 349}}, "Before you send:"), " Staff review each report before it appears in the listings."
          )
        )
      )
    )
  );
}
