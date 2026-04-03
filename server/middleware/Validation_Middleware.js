import { Joi, Segments, celebrate } from "celebrate";

//--------------------------------------------  Sign Up Validation --------------------------------
/**
 * @desc Validate user signup request
 * @route POST /api/auth/user/register
 * @body username (string, 3-20 chars, required)
 *       email (valid email, required)
 *       password (6-30 chars, at least 1 uppercase, 1 special char @#&%, required)
 *       confirm_password (must match password, required)
 *       gender ("male" | "female", required)
 */
const signup_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    username: Joi.string().min(3).max(20).required(),
    email: Joi.string().email().required(),
    password: Joi.string()
      .pattern(/^(?=.*[A-Z])(?=.*[@#&%]).{8,30}$/)
      .required()
      .messages({
        "string.pattern.base":
          "Password must be 8-30 characters long, contain at least 1 uppercase letter, and 1 special character (@, #, &, %).",
        "any.required": "Password is required.",
      }),
    confirm_password: Joi.string()
      .valid(Joi.ref("password"))
      .required()
      .messages({
        "any.only": "Passwords do not match.",
        "any.required": "Confirm password is required.",
      }),
    gender: Joi.string().valid("male", "female", "other").required().messages({
      "any.only": "Gender must be either 'male', 'female', or 'other'.",
      "any.required": "Gender is required.",
    }),
  }),
});

//--------------------------------------------  Sign In Validation --------------------------------
/**
 * @desc Validate user login request
 * @route POST /api/auth/user/login
 * @body email (valid email, required)
 *       password ( required)
 *       rememberMe (boolean, optional)
 */
const signIn_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    email: Joi.string().email().required().messages({
      "string.email": "Please enter a valid email address.",
      "any.required": "Email is required.",
    }),
    password: Joi.string().required().messages({
      "any.required": "Password is required.",
    }),
    rememberMe: Joi.boolean().default(false),
  }),
});

//--------------------------------------------  Email Validation --------------------------------
/**
 * @desc Validate email input (for forgot password or similar)
 * @route POST /api/auth/user/email_verify_resend, /api/auth/user/email_verify_resend_password_reset
 * @body email (valid email, required)
 */
const email_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    email: Joi.string().email().required().messages({
      "string.email": "Please enter a valid email address.",
      "any.required": "Email is required.",
    }),
  }),
});

//--------------------------------------------  Email + OTP Validation --------------------------------
/**
 * @desc Validate email and OTP code
 * @route POST /api/auth/verify-otp
 * @body email (valid email, required)
 *       code (6-digit number as string, required)
 */
const email_OTP_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    email: Joi.string().email().required().messages({
      "string.email": "Please enter a valid email address.",
      "any.required": "Email is required.",
    }),
    code: Joi.string()
      .pattern(/^\d{6}$/)
      .required()
      .messages({
        "string.pattern.base": "OTP code must be a 6-digit number.",
        "any.required": "OTP code is required.",
      }),
  }),
});

//--------------------------------------------  Reset Password Validation --------------------------------
/**
 * @desc Validate reset password request
 * @route POST /api/auth/reset_password
 * @body code (6-digit OTP as string, required)
 *       token (hex string, required)
 */
const reset_Password_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    password: Joi.string()
      .pattern(/^(?=.*[A-Z])(?=.*[@#&%]).{6,30}$/)
      .required()
      .messages({
        "string.pattern.base":
          "Password must be 6-30 characters long, contain at least 1 uppercase letter, and 1 special character (@, #, &, %).",
        "any.required": "Password is required.",
      }),
    confirm_password: Joi.string()
      .valid(Joi.ref("password"))
      .required()
      .messages({
        "any.only": "Passwords do not match.",
        "any.required": "Confirm password is required.",
      }),
    token: Joi.string()
      .pattern(/^[a-f0-9]+$/i)
      .required()
      .messages({
        "string.pattern.base":
          "Invalid reset token format. Must be a hex string.",
        "any.required": "Reset token is required.",
      }),
  }),
});

//--------------------------------------------  Change Password Validation --------------------------------
/**
 * @desc Validate Change password 
 * @route POST /api/auth/password_change

 */
const password_change_validation = celebrate({
  [Segments.BODY]: Joi.object({
    password: Joi.string()
      .pattern(/^(?=.*[A-Z])(?=.*[@#&%]).{6,30}$/)
      .required()
      .messages({
        "string.pattern.base":
          "Password must be 6-30 characters long, contain at least 1 uppercase letter, and 1 special character (@, #, &, %).",
        "any.required": "Password is required.",
      }),
    confirm_password: Joi.string()
      .valid(Joi.ref("password"))
      .required()
      .messages({
        "any.only": "Passwords do not match.",
        "any.required": "Confirm password is required.",
      }),
    current_password: Joi.string().required().messages({
      "any.required": "Current password is required.",
    }),
  }),
});

//--------------------------------------------  User Validations --------------------------------
/**
 * @desc Validate query parameters for getting all users
 * @route GET /api/auth/user/get_all_users
 * @queryParams search (optional string)
 *             status ("locked", "banned", "active", "suspend", "all") default "all"
 *             role ("admin", "staff", "customer", "all") default "all"
 *             limit (integer 1-100) default 10
 */
const get_All_Users_Validation = celebrate({
  [Segments.QUERY]: Joi.object({
    search: Joi.string().allow("").optional(),
    status: Joi.string()
      .valid("locked", "banned", "active", "suspend", "all")
      .default("all"),
    role: Joi.string()
      .valid("admin", "affiliate", "all")
      .default("all"),
    limit: Joi.number().integer().min(1).max(100).default(10),
    page: Joi.number().integer().min(1).max(100).default(1),
  }),
});

/**
 * @desc Validate user update request
 * @route PUT /api/auth/users/update/:id
 * @params id (user ID in URL)
 * @body status ("locked", "banned", "active", "suspend") optional
 *       role ("admin", "staff", "customer") optional
 *       status_untill optional
 *       At least one of status or role must be provided
 */
const update_User_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().required().messages({
      "number.base": "User ID must be a number.",
      "any.required": "User ID is required.",
    }),
  }),

  [Segments.BODY]: Joi.object({
    status: Joi.string()
      .valid("locked", "banned", "active", "suspend")
      .optional(),
    role: Joi.string().valid("admin", "affiliate").optional(),
    status_until: Joi.date().optional(), // accept a valid date,
    reason: Joi.string().optional(),
    duration: Joi.string().optional(),
  })
    .or("status", "role")
    .messages({
      "object.missing": "At least one field (status or role) must be provided.",
    }),
});

/**
 * @desc Validate user deletion request
 * @route DELETE /api/auth/users/delete/:id
 * @params id (user ID in URL, required)
 */
const delete_User_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().required().messages({
      "number.base": "User ID must be a number.",
      "any.required": "User ID is required.",
    }),
  }),
});

//--------------------------------------------  User Profile Update Validation --------------------------------

/**
 * @desc Validate user profile update request
 * @route PUT /api/auth/users/update_profile
 * @access Private (user must be logged in)
 * @body username (string, optional, 3-20 chars)
 *       email (valid email, optional)
 *       profile_pic (file upload handled separately, optional)
 */
const update_Profile_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    username: Joi.string().min(3).max(20).optional().messages({
      "string.min": "Username must be at least 3 characters long.",
      "string.max": "Username cannot exceed 20 characters.",
    }),
    email: Joi.string().email().optional().messages({
      "string.email": "Please enter a valid email address.",
    }),
    gender: Joi.string().valid("male", "female", "other").required().messages({
      "any.only": "Gender must be either 'male', 'female', or 'other'.",
      "any.required": "Gender is required.",
    }),
  }),
});

/**
 * @desc Validate updating user profile page (bio, social links)
 * @route PUT /api/auth/users/update_profile_page
 */
const update_Profile_Page_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    bio: Joi.string().trim().max(1000).optional().allow(""),
    social_links: Joi.string().optional().allow(""), // JSON string from frontend
  }),
});

// ============================================================================
// PRODUCT VALIDATIONS
// ============================================================================

/**
 * @desc Validate params for fetching a single product by ID
 * @route GET /api/auth/products/:name/:id
 */
const get_Product_By_Name_Id_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().positive().required().messages({
      "number.base": "Product ID must be a number.",
      "number.positive": "Product ID must be positive.",
      "any.required": "Product ID is required.",
    }),
    name: Joi.string().required().trim().messages({
      "any.required": "Product Name is required.",
    }),
  }),
  [Segments.QUERY]: Joi.object({
    include_variants: Joi.string().valid("true", "false").default("true"),
  }),
});

/**
 * @desc Validate query parameters for fetching all products
 * @route GET /api/auth/products/get
 */
const get_All_Products_Validation = celebrate({
  [Segments.QUERY]: Joi.object({
    search: Joi.string().trim().allow("").optional(),
    category: Joi.alternatives()
      .try(Joi.string().valid("all"), Joi.number().integer().positive())
      .default("all"),
    status: Joi.string()
      .valid("active", "inactive", "out_of_stock", "all")
      .default("all"),
    tag: Joi.string().trim().allow("").optional(),
    limit: Joi.number().integer().min(1).max(1000).default(10),
    include_variants: Joi.string().valid("true", "false").default("true"),
    page: Joi.number().integer().min(1).default(1),
  }),
});

/**
 * @desc Validate params for fetching a single product by ID
 * @route GET /api/auth/products/:id
 */
const get_Product_By_Id_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().positive().required().messages({
      "number.base": "Product ID must be a number.",
      "number.positive": "Product ID must be positive.",
      "any.required": "Product ID is required.",
    }),
  }),
  [Segments.QUERY]: Joi.object({
    include_variants: Joi.string().valid("true", "false").default("true"),
  }),
});

/**
 * @desc Validate body for creating a product
 * @route POST /api/auth/products/create
 */
const create_Product_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    name: Joi.string().trim().min(1).max(255).required().messages({
      "string.empty": "Product name cannot be empty.",
      "string.min": "Product name must be at least 1 character.",
      "string.max": "Product name cannot exceed 255 characters.",
      "any.required": "Product name is required.",
    }),
    description: Joi.string().trim().allow("").max(5000).optional(),
    price: Joi.number().positive().precision(2).required().messages({
      "number.base": "Price must be a number.",
      "number.positive": "Price must be positive.",
      "any.required": "Price is required.",
    }),
    discount: Joi.number()
      .min(0)
      .max(999.99)
      .precision(2)
      .optional()
      .default(0)
      .messages({
        "number.min": "Discount cannot be negative.",
        "number.max": "Discount cannot exceed 999.99.",
      }),
    stock: Joi.number().integer().min(0).required().messages({
      "number.base": "Stock must be a number.",
      "number.integer": "Stock must be an integer.",
      "number.min": "Stock cannot be negative.",
      "any.required": "Stock is required.",
    }),
    category_id: Joi.number().integer().positive().optional().messages({
      "number.base": "Category ID must be a number.",
      "number.positive": "Category ID must be positive.",
    }),
    status: Joi.string()
      .valid("active", "inactive", "out_of_stock")
      .optional()
      .default("active")
      .messages({
        "any.only": "Status must be one of: active, inactive, out_of_stock.",
      }),
    tags: Joi.alternatives()
      .try(
        Joi.array().items(Joi.string().trim()).max(20),
        Joi.string().trim().allow(""),
      )
      .optional(),
    // Files validated via multer middleware (max 5 images, 1 video)
  }),
});

/**
 * @desc Validate body and params for updating a product
 * @route PUT /api/auth/products/:id
 */
const update_Product_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().positive().required().messages({
      "number.base": "Product ID must be a number.",
      "number.positive": "Product ID must be positive.",
      "any.required": "Product ID is required.",
    }),
  }),
  [Segments.BODY]: Joi.object({
    name: Joi.string().trim().min(1).max(255).optional().messages({
      "string.empty": "Product name cannot be empty.",
      "string.min": "Product name must be at least 1 character.",
      "string.max": "Product name cannot exceed 255 characters.",
    }),
    description: Joi.string().trim().allow("").max(5000).optional(),
    price: Joi.number().positive().precision(2).optional().messages({
      "number.positive": "Price must be positive.",
    }),
    discount: Joi.number().min(0).max(999.99).precision(2).optional().messages({
      "number.min": "Discount cannot be negative.",
      "number.max": "Discount cannot exceed 999.99.",
    }),
    stock: Joi.number().integer().min(0).optional().messages({
      "number.integer": "Stock must be an integer.",
      "number.min": "Stock cannot be negative.",
    }),
    category_id: Joi.number().integer().positive().optional().messages({
      "number.positive": "Category ID must be positive.",
    }),
    status: Joi.string()
      .valid("active", "inactive", "out_of_stock")
      .optional()
      .messages({
        "any.only": "Status must be one of: active, inactive, out_of_stock.",
      }),
    tags: Joi.alternatives()
      .try(
        Joi.array().items(Joi.string().trim()).max(20),
        Joi.string().trim().allow(""),
      )
      .optional(),
    // Files validated via multer middleware
  })
    .min(1)
    .messages({
      "object.min": "At least one field must be provided for update.",
    }),
});

/**
 * @desc Validate params for deleting a product
 * @route DELETE /api/auth/products/:id
 */
const delete_Product_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().positive().required().messages({
      "number.base": "Product ID must be a number.",
      "number.positive": "Product ID must be positive.",
      "any.required": "Product ID is required.",
    }),
  }),
});

// ============================================================================
// VARIANT VALIDATIONS
// ============================================================================

/**
 * @desc Validate body for creating a variant
 * @route POST /api/auth/variants/create
 */
const create_Variant_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    product_id: Joi.number().integer().positive().required().messages({
      "number.base": "Product ID must be a number.",
      "number.positive": "Product ID must be positive.",
      "any.required": "Product ID is required.",
    }),
    sku: Joi.string().trim().min(1).max(100).required().messages({
      "string.empty": "SKU cannot be empty.",
      "string.min": "SKU must be at least 1 character.",
      "string.max": "SKU cannot exceed 100 characters.",
      "any.required": "SKU is required.",
    }),
    name: Joi.string().trim().min(1).max(255).required().messages({
      "string.empty": "Variant name cannot be empty.",
      "string.min": "Variant name must be at least 1 character.",
      "string.max": "Variant name cannot exceed 255 characters.",
      "any.required": "Variant name is required.",
    }),
    price: Joi.number().positive().precision(2).required().messages({
      "number.base": "Price must be a number.",
      "number.positive": "Price must be positive.",
      "any.required": "Price is required.",
    }),
    discount: Joi.number()
      .min(0)
      .max(999.99)
      .precision(2)
      .optional()
      .default(0)
      .messages({
        "number.min": "Discount cannot be negative.",
        "number.max": "Discount cannot exceed 999.99.",
      }),
    stock: Joi.number().integer().min(0).required().messages({
      "number.base": "Stock must be a number.",
      "number.integer": "Stock must be an integer.",
      "number.min": "Stock cannot be negative.",
      "any.required": "Stock is required.",
    }),
    attributes: Joi.array()
      .items(
        Joi.object({
          name: Joi.string().trim().min(1).max(50).required().messages({
            "string.empty": "Attribute name cannot be empty.",
            "string.max": "Attribute name cannot exceed 50 characters.",
            "any.required": "Attribute name is required.",
          }),
          value: Joi.string().trim().min(1).max(50).required().messages({
            "string.empty": "Attribute value cannot be empty.",
            "string.max": "Attribute value cannot exceed 50 characters.",
            "any.required": "Attribute value is required.",
          }),
        }),
      )
      .min(1)
      .max(10)
      .optional()
      .messages({
        "array.min": "At least one attribute must be provided.",
        "array.max": "Cannot exceed 10 attributes per variant.",
      }),
  }),
});

/**
 * @desc Validate body and params for updating a variant
 * @route PUT /api/auth/variants/:id
 */
const update_Variant_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().positive().required().messages({
      "number.base": "Variant ID must be a number.",
      "number.positive": "Variant ID must be positive.",
      "any.required": "Variant ID is required.",
    }),
  }),
  [Segments.BODY]: Joi.object({
    product_id: Joi.number().integer().positive().required().messages({
      "number.base": "Product ID must be a number.",
      "number.positive": "Product ID must be positive.",
      "any.required": "Product ID is required.",
    }),
    sku: Joi.string().trim().min(1).max(100).optional().messages({
      "string.empty": "SKU cannot be empty.",
      "string.max": "SKU cannot exceed 100 characters.",
    }),
    name: Joi.string().trim().min(1).max(255).optional().messages({
      "string.empty": "Variant name cannot be empty.",
      "string.max": "Variant name cannot exceed 255 characters.",
    }),
    price: Joi.number().positive().precision(2).optional().messages({
      "number.positive": "Price must be positive.",
    }),
    discount: Joi.number().min(0).max(999.99).precision(2).optional().messages({
      "number.min": "Discount cannot be negative.",
      "number.max": "Discount cannot exceed 999.99.",
    }),
    stock: Joi.number().integer().min(0).optional().messages({
      "number.integer": "Stock must be an integer.",
      "number.min": "Stock cannot be negative.",
    }),
    attributes: Joi.array()
      .items(
        Joi.object({
          name: Joi.string().trim().min(1).max(50).required().messages({
            "string.empty": "Attribute name cannot be empty.",
            "string.max": "Attribute name cannot exceed 50 characters.",
          }),
          value: Joi.string().trim().min(1).max(50).required().messages({
            "string.empty": "Attribute value cannot be empty.",
            "string.max": "Attribute value cannot exceed 50 characters.",
          }),
        }),
      )
      .min(0)
      .max(10)
      .optional()
      .messages({
        "array.max": "Cannot exceed 10 attributes per variant.",
      }),
  })
    .min(1)
    .messages({
      "object.min": "At least one field must be provided for update.",
    }),
});

/**
 * @desc Validate params for getting variants by product ID
 * @route GET /api/auth/variants/product/:product_id
 */
const get_Product_Variants_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    product_id: Joi.number().integer().positive().required().messages({
      "number.base": "Product ID must be a number.",
      "number.positive": "Product ID must be positive.",
      "any.required": "Product ID is required.",
    }),
  }),
});

/**
 * @desc Validate params for getting a single variant by ID
 * @route GET /api/auth/variants/:id
 */
const get_Variant_By_Id_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().positive().required().messages({
      "number.base": "Variant ID must be a number.",
      "number.positive": "Variant ID must be positive.",
      "any.required": "Variant ID is required.",
    }),
  }),
});

/**
 * @desc Validate query parameters for getting all variants
 * @route GET /api/auth/variants/get
 */
const get_All_Variants_Validation = celebrate({
  [Segments.QUERY]: Joi.object({
    search: Joi.string().trim().allow("").optional(),
    limit: Joi.number().integer().min(1).max(1000).default(50),
  }),
});

/**
 * @desc Validate params for deleting a variant
 * @route DELETE /api/auth/variants/:id
 */
const delete_Variant_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().positive().required().messages({
      "number.base": "Variant ID must be a number.",
      "number.positive": "Variant ID must be positive.",
      "any.required": "Variant ID is required.",
    }),
  }),
});

/**
 * -------------------------------------------- Get All Categories Validation --------------------------------
 * @desc Validate query parameters for fetching categories
 * @route GET /api/auth/categories/get
 * @queryParams
 *    status (optional) - "active" | "inactive" | "all" (default: "all")
 *    parent_id (optional) - number or "null" (for main categories)
 *    search (optional) - string
 */
const get_All_Categories_Validation = celebrate({
  [Segments.QUERY]: Joi.object({
    status: Joi.string().valid("active", "inactive", "all").default("all"),
    parent_id: Joi.alternatives()
      .try(Joi.number().integer(), Joi.string().valid("null"))
      .optional(),
    search: Joi.string().trim().allow("").optional(),
  }),
});

/**
 * -------------------------------------------- Create Category Validation --------------------------------
 * @desc Validate body for creating a category
 * @route POST /api/auth/category/create
 * @body name (string, required)
 *       parent_id (number, optional)
 *       status ("active"|"inactive", optional, default "active")
 */
const create_Category_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    name: Joi.string().trim().required().messages({
      "any.required": "Category name is required.",
    }),
    parent_id: Joi.number().allow(null).optional(),
    status: Joi.string()
      .valid("active", "inactive")
      .optional()
      .default("active"),
  }),
});

/**
 * -------------------------------------------- Update Category Validation --------------------------------
 * @desc Validate params and body for updating a category
 * @route PUT /api/auth/category/:id
 * @params id (category ID, required)
 * @body name, parent_id, status (at least one required)
 */
const update_Category_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().required().messages({
      "number.base": "Category ID must be a number.",
      "any.required": "Category ID is required.",
    }),
  }),
  [Segments.BODY]: Joi.object({
    name: Joi.string().trim().optional(),
    parent_id: Joi.number().allow(null).optional(),
    status: Joi.string().valid("active", "inactive").optional(),
  })
    .min(1)
    .messages({
      "object.min":
        "At least one field (name, parent_id, or status) must be provided for update.",
    }),
});

/**
 * -------------------------------------------- Delete Category Validation --------------------------------
 * @desc Validate params for deleting a category
 * @route DELETE /api/auth/category/:id
 * @params id (category ID, required)
 */
const delete_Category_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().required().messages({
      "number.base": "Category ID must be a number.",
      "any.required": "Category ID is required.",
    }),
  }),
});

/**
 * -------------------------------------------- Get Categories by Parent Name Validation --------------------------------
 * @desc Validate params for fetching categories or subcategories
 * @route GET /api/auth/categories/name
 * @route GET /api/auth/categories/:parentName
 * @params parentName (optional string)
 */
const get_Categories_Name_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    parentName: Joi.string().trim().optional(),
  }),
});

/**
 * -------------------------------------------- Get All Banners Validation --------------------------------
 * @desc Validate query parameters for fetching banners
 * @route GET /api/auth/banners/get
 * @queryParams
 *    status (optional) - "active" | "inactive" | "all" (default: "all")
 *    search (optional) - string (matches title or text_content)
 */
const get_All_Banners_Validation = celebrate({
  [Segments.QUERY]: Joi.object({
    status: Joi.string().valid("active", "inactive", "all").default("all"),
    search: Joi.string().trim().allow("").optional(),
  }),
});

/**
 * -------------------------------------------- Create Banner Validation --------------------------------
 * @desc Validate body for creating a banner
 * @route POST /api/auth/banners/create
 * @body title (string, required)
 *       text_content (string, optional)
 *       button_text (string, optional)
 *       button_link (string, optional)
 *       display_order (number, optional, default 0)
 *       status ("active"|"inactive", optional, default "active")
 *       image (file, optional)
 */
const create_Banner_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    title: Joi.string().trim().optional(),
    text_content: Joi.string().allow("").optional(),
    button_text: Joi.string().allow("").optional(),
    button_link: Joi.string().uri().allow("").optional().messages({
      "string.uri": "Button link must be a valid URL.",
    }),
    display_order: Joi.number().integer().optional().default(0),
    status: Joi.string()
      .valid("active", "inactive")
      .optional()
      .default("active"),
  }),
});

/**
 * -------------------------------------------- Update Banner Validation --------------------------------
 * @desc Validate params and body for updating a banner
 * @route PUT /api/auth/banners/:id
 * @params id (banner ID, required)
 * @body title, text_content, button_text, button_link, display_order, status (at least one required)
 *       image (file, optional)
 */
const update_Banner_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().required().messages({
      "number.base": "Banner ID must be a number.",
      "any.required": "Banner ID is required.",
    }),
  }),
  [Segments.BODY]: Joi.object({
    title: Joi.string().trim().optional(),
    text_content: Joi.string().allow("").optional(),
    button_text: Joi.string().allow("").optional(),
    button_link: Joi.string().uri().allow("").optional().messages({
      "string.uri": "Button link must be a valid URL.",
    }),
    display_order: Joi.number().integer().optional(),
    status: Joi.string().valid("active", "inactive").optional(),
  })
    .min(1)
    .messages({
      "object.min": "At least one field must be provided for update.",
    }),
});

/**
 * -------------------------------------------- Delete Banner Validation --------------------------------
 * @desc Validate params for deleting a banner
 * @route DELETE /api/auth/banners/:id
 * @params id (banner ID, required)
 */
const delete_Banner_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().required().messages({
      "number.base": "Banner ID must be a number.",
      "any.required": "Banner ID is required.",
    }),
  }),
});

/**
 * -------------------------------------------- Get All Sliders Validation --------------------------------
 * @desc Validate query parameters for fetching sliders
 * @route GET /api/auth/sliders/get
 * @queryParams
 *    status (optional) - "active" | "inactive" | "all" (default: "all")
 *    search (optional) - string (matches title or text_content)
 */
const get_All_Sliders_Validation = celebrate({
  [Segments.QUERY]: Joi.object({
    status: Joi.string().valid("active", "inactive", "all").default("all"),
    search: Joi.string().trim().allow("").optional(),
  }),
});

/**
 * -------------------------------------------- Create Slider Validation --------------------------------
 * @desc Validate body for creating a slider
 * @route POST /api/auth/sliders/create
 * @body title (string, required)
 *       text_content (string, optional)
 *       button_text (string, optional)
 *       button_link (string, optional, must be valid URL)
 *       display_order (number, optional, default 0)
 *       status ("active"|"inactive", optional, default "active")
 *       image (file, optional)
 */
const create_Slider_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    title: Joi.string().trim().required().messages({
      "any.required": "Title is required.",
    }),
    text_content: Joi.string().allow("").optional(),
    button_text: Joi.string().allow("").optional(),
    button_link: Joi.string().uri().allow("").optional().messages({
      "string.uri": "Button link must be a valid URL.",
    }),
    display_order: Joi.number().integer().optional().default(0),
    status: Joi.string()
      .valid("active", "inactive")
      .optional()
      .default("active"),
  }),
});

/**
 * -------------------------------------------- Update Slider Validation --------------------------------
 * @desc Validate params and body for updating a slider
 * @route PUT /api/auth/sliders/:id
 * @params id (slider ID, required)
 * @body title, text_content, button_text, button_link, display_order, status (at least one required)
 *       image (file, optional)
 */
const update_Slider_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().required().messages({
      "number.base": "Slider ID must be a number.",
      "any.required": "Slider ID is required.",
    }),
  }),
  [Segments.BODY]: Joi.object({
    title: Joi.string().trim().optional(),
    text_content: Joi.string().allow("").optional(),
    button_text: Joi.string().allow("").optional(),
    button_link: Joi.string().uri().allow("").optional().messages({
      "string.uri": "Button link must be a valid URL.",
    }),
    display_order: Joi.number().integer().optional(),
    status: Joi.string().valid("active", "inactive").optional(),
  })
    .min(1)
    .messages({
      "object.min": "At least one field must be provided for update.",
    }),
});

/**
 * -------------------------------------------- Delete Slider Validation --------------------------------
 * @desc Validate params for deleting a slider
 * @route DELETE /api/auth/sliders/:id
 * @params id (slider ID, required)
 */
const delete_Slider_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().required().messages({
      "number.base": "Slider ID must be a number.",
      "any.required": "Slider ID is required.",
    }),
  }),
});

/**
 * -------------------------------------------- Revoke Session Validation --------------------------------
 * @desc No body required, user_id comes from session
 * @route GET /api/auth/user/revoke_session
 */

const Revoke_Session_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    revoke_id: Joi.string()
      .pattern(/^[A-Za-z0-9_-]+$/) // letters, numbers, underscore, dash
      .required()
      .messages({
        "string.pattern.base":
          "Invalid revoke_id format. Must be alphanumeric with _ or - only.",
        "any.required": "revoke_id is required.",
      }),
  }),
});

const AffiliateProductValidation = celebrate({
  [Segments.BODY]: Joi.object({
    name: Joi.string().max(255).required(),
    description: Joi.string().optional(),

    link_url: Joi.string()
      .uri({ scheme: ["http", "https"] })
      .max(255)
      .required()
      .messages({
        "string.uri": "Invalid product link URL.",
        "any.required": "Product link (link_url) is required.",
      }),

    category_id: Joi.number().integer().required(),
    tags: Joi.array().items(Joi.string()).optional(),

    image_url: Joi.string()
      .uri({ scheme: ["http", "https"] })
      .max(500)
      .messages({
        "string.uri": "Invalid image URL format.",
      }),

    status: Joi.string()
      .valid("active", "inactive", "out_of_stock")
      .default("active"),
  }),
});

const ProductValidation = celebrate({
  [Segments.BODY]: Joi.object({
    name: Joi.string().max(255).required(),
    description: Joi.string().optional(),
    price: Joi.number().precision(2).positive().required(),
    discount: Joi.number().precision(2).min(0).max(100).optional(),
    stock: Joi.number().integer().min(0).required(),
    category_id: Joi.number().integer().required(),
    tags: Joi.array().items(Joi.string()).optional(),

    image_url: Joi.string()
      .uri({ scheme: ["http", "https"] })
      .max(500)
      .messages({
        "string.uri":
          "Invalid image_url. Must be a valid link starting with http or https.",
      }),

    status: Joi.string()
      .valid("active", "inactive", "out_of_stock")
      .default("active"),
  }),
});

//------------------------------------- 2FA -------------------------------------------------

/**

* @desc Validate 2FA setup request
* @route POST /api/auth/user/2fa_setup
* @body method ("app"|"email") required
  */
const OTP_Setup_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    method: Joi.string().valid("app", "email").required().messages({
      "any.only": "Method must be either 'app' or 'email'.",
      "any.required": "Method is required.",
    }),
  }),
});

/**

* @desc Validate 2FA verification request
* @route POST /api/auth/user/2fa_verify
* @body method ("app"|"email") required
* ```
    token (6-digit string) required
  ```

*/
const verify_OTP_Setup_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    method: Joi.string().valid("app", "email").required().messages({
      "any.only": "Method must be either 'app' or 'email'.",
      "any.required": "Method is required.",
    }),
    token: Joi.string()
      .length(6)
      .pattern(/^\d{6}$/)
      .required()
      .messages({
        "string.length": "Token must be 6 digits.",
        "string.pattern.base": "Token must be numeric.",
        "any.required": "Token is required.",
      }),
    rememberMe: Joi.boolean().default(false),
  }),
});

/**

* @desc Validate 2FA disable verification request
* @route POST /api/auth/user/2fa_disable
* @body token (6-digit string) required
  */
const disable_2FA_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    token: Joi.string()
      .length(6)
      .pattern(/^\d{6}$/)
      .required()
      .messages({
        "string.length": "Token must be 6 digits.",
        "string.pattern.base": "Token must be numeric.",
        "any.required": "Token is required.",
      }),
  }),
});

/**

* @desc No body validation required for 2FA disable request email trigger
* @route GET /api/auth/user/2fa_disable_req
  */
const disable_2FA_REQ_Validation = celebrate({
  [Segments.BODY]: Joi.object({}).optional(),
});

/**
 * @desc Validate load more replies request
 * @route GET /api/auth/comments/:comment_id/replies
 */
const loadMoreReplies_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    comment_id: Joi.number().integer().positive().required().messages({
      "number.base": "Comment ID must be a number.",
      "number.integer": "Comment ID must be an integer.",
      "number.positive": "Comment ID must be positive.",
      "any.required": "Comment ID is required.",
    }),
  }),
  [Segments.QUERY]: Joi.object({
    page: Joi.number().integer().min(1).optional().messages({
      "number.base": "Page must be a number.",
      "number.integer": "Page must be an integer.",
      "number.min": "Page must be at least 1.",
    }),
    limit: Joi.number().integer().min(1).optional().messages({
      "number.base": "Limit must be a number.",
      "number.integer": "Limit must be an integer.",
      "number.min": "Limit must be at least 1.",
    }),
  }),
});

/**
 * @desc Validate get reply count request
 * @route GET /api/auth/comments/:comment_id/replies/count
 */
const getReplyCount_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    comment_id: Joi.number().integer().positive().required().messages({
      "number.base": "Comment ID must be a number.",
      "number.integer": "Comment ID must be an integer.",
      "number.positive": "Comment ID must be positive.",
      "any.required": "Comment ID is required.",
    }),
  }),
});

/**
 * @desc Validate rating submission
 * @route POST /api/auth/products/:id/rate
 */
const submitRating_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().positive().required().messages({
      "number.base": "Product ID must be a number.",
      "number.positive": "Product ID must be positive.",
      "any.required": "Product ID is required.",
    }),
  }),
  [Segments.BODY]: Joi.object({
    stars: Joi.number().integer().min(1).max(5).required().messages({
      "number.base": "Rating must be a number.",
      "number.min": "Rating cannot be less than 1 star.",
      "number.max": "Rating cannot exceed 5 stars.",
      "any.required": "Rating (stars) is required.",
    }),
  }),
});

/**
 * @desc Validate comment creation (text + optional parent)
 * @route POST /api/auth/products/:id/comments
 */
const createComment_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().positive().required().messages({
      "number.base": "Product ID must be a number.",
      "number.positive": "Product ID must be positive.",
      "any.required": "Product ID is required.",
    }),
  }),
  [Segments.BODY]: Joi.object({
    content: Joi.string().trim().min(2).max(2000).required().messages({
      "string.empty": "Comment cannot be empty.",
      "string.min": "Comment must be at least 2 characters.",
      "string.max": "Comment cannot exceed 2000 characters.",
      "any.required": "Comment content is required.",
    }),
    parent_comment_id: Joi.number()
      .integer()
      .positive()
      .optional()
      .allow(null)
      .messages({
        "number.base": "Parent comment ID must be a number.",
        "number.positive": "Parent comment ID must be positive.",
      }),
  }),
});

/**
 * @desc Validate fetching comments with pagination
 * @route GET /api/auth/products/:id/comments
 */
const getComments_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().positive().required().messages({
      "number.base": "Product ID must be a number.",
      "number.positive": "Product ID must be positive.",
      "any.required": "Product ID is required.",
    }),
  }),
  [Segments.QUERY]: Joi.object({
    limit: Joi.number().integer().min(1).max(100).default(20).messages({
      "number.min": "Limit must be at least 1.",
      "number.max": "Limit cannot exceed 100.",
    }),
    page: Joi.number().integer().min(1).default(1).messages({
      "number.min": "Page must be at least 1.",
    }),
  }),
});

/**
 * @desc Validate deleting own comment
 * @route DELETE /api/auth/comments/:comment_id
 */
const deleteComment_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    comment_id: Joi.number().integer().positive().required().messages({
      "number.base": "Comment ID must be a number.",
      "number.positive": "Comment ID must be positive.",
      "any.required": "Comment ID is required.",
    }),
  }),
});

/**
 * -------------------------------------------- Add to Cart Validation --------------------------------
 * @desc Validate body for adding an item to the cart
 * @route POST /api/auth/cart/add
 * @body product_id (required), variant_id (optional), quantity (optional, default 1)
 */
const add_To_Cart_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    product_id: Joi.number().integer().required().messages({
      "number.base": "Product ID must be a number.",
      "any.required": "Product ID is required.",
    }),
    variant_id: Joi.number().integer().allow(null),
    quantity: Joi.number().integer().required().messages({
      "number.base": "Quantity must be a number.",
      "number.integer": "Quantity must be an integer.",
    }),
  }),
});

/**
 * -------------------------------------------- Remove from Cart Validation --------------------------------
 * @desc Validate params for removing an item from the cart
 * @route DELETE /api/auth/cart/remove/:cart_id
 * @params cart_id (required)
 */
const remove_From_Cart_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    cart_id: Joi.number().integer().required().messages({
      "number.base": "Cart ID must be a number.",
      "any.required": "Cart ID is required.",
    }),
  }),
});

/**
 * @desc Validate update cart quantity
 */
const update_Cart_Quantity_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    cart_id: Joi.number().integer().required(),
  }),
  [Segments.BODY]: Joi.object({
    quantity: Joi.number().integer().min(1).required().messages({
      "any.required": "Quantity is required.",
    }),
  }),
});

/**
 * -------------------------------------------- Add to Wishlist Validation --------------------------------
 * @desc Validate body for adding an item to the wishlist
 * @route POST /api/auth/wishlist/add
 * @body product_id (required), variant_id (optional)
 */
const add_To_Wishlist_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    product_id: Joi.number().integer().required().messages({
      "number.base": "Product ID must be a number.",
      "any.required": "Product ID is required.",
    }),
    variant_id: Joi.number().integer().allow(null),
  }),
});

/**
 * -------------------------------------------- Remove from Wishlist Validation --------------------------------
 * @desc Validate params for removing an item from the wishlist
 * @route DELETE /api/auth/wishlist/remove/:wishlist_id
 * @params wishlist_id (required)
 */
const remove_From_Wishlist_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    wishlist_id: Joi.number().integer().required().messages({
      "number.base": "Wishlist ID must be a number.",
      "any.required": "Wishlist ID is required.",
    }),
  }),
});// ============================================================================
// ORDER MANAGEMENT VALIDATIONS
// ============================================================================

/**
 * @desc Validate checkout request
 * @route POST /api/auth/orders/checkout
 */
const checkout_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    shipping_full_name: Joi.string().trim().max(255).required().messages({
      "any.required": "Full name is required.",
    }),
    shipping_phone: Joi.string().trim().max(20).required().messages({
      "any.required": "Phone number is required.",
    }),
    shipping_secondary_phone: Joi.string().trim().max(20).optional().allow(""),
    shipping_email: Joi.string().email().required().messages({
      "any.required": "Email is required.",
      "string.email": "Please enter a valid email address.",
    }),
    shipping_address_line1: Joi.string().trim().max(255).required().messages({
      "any.required": "Address is required.",
    }),
    shipping_city: Joi.string().trim().max(100).required().messages({
      "any.required": "City is required.",
    }),
    shipping_state: Joi.string().trim().max(100).required().messages({
      "any.required": "State is required.",
    }),
    payment_method: Joi.string()
      .valid("cod", "esewa", "khalti", "bank_transfer")
      .required()
      .messages({
        "any.only": "Invalid payment method.",
        "any.required": "Payment method is required.",
      }),
    items: Joi.array()
      .items(
        Joi.object({
          product_id: Joi.number().integer().positive().required(),
          quantity: Joi.number().integer().positive().required(),
        })
      )
      .min(1)
      .required()
      .messages({
        "array.min": "At least one item is required in the order.",
      }),
  }),
});

/**
 * @desc Validate query parameters for getting current user orders
 * @route GET /api/auth/orders/my-orders
 */
const get_My_Orders_Validation = celebrate({
  [Segments.QUERY]: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    status: Joi.string()
      .valid("all", "pending", "processing", "shipped", "delivered", "cancelled", "refunded")
      .default("all"),
    search: Joi.string().allow("").optional(),
  }),
});

/**
 * @desc Validate order ID in params
 */
const order_Id_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().positive().required().messages({
      "number.base": "Order ID must be a number.",
      "any.required": "Order ID is required.",
    }),
  }),
});

/**
 * @desc Validate cancel order request
 */
const cancel_Order_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),
  [Segments.BODY]: Joi.object({
    reason: Joi.string().trim().max(500).optional(),
  }),
});

/**
 * @desc Validate query parameters for admin getting all orders
 */
const admin_Get_Orders_Validation = celebrate({
  [Segments.QUERY]: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    status: Joi.string()
      .valid("all", "pending", "processing", "shipped", "delivered", "cancelled", "refunded")
      .default("all"),
    payment_status: Joi.string()
      .valid("all", "pending", "paid", "failed", "refunded")
      .default("all"),
    search: Joi.string().allow("").optional(),
  }),
});

/**
 * @desc Validate admin updating order status
 */
const admin_Update_Order_Status_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),
  [Segments.BODY]: Joi.object({
    status: Joi.string()
      .valid("pending", "processing", "shipped", "delivered", "cancelled", "refunded")
      .optional(),
    payment_status: Joi.string()
      .valid("pending", "paid", "failed", "refunded")
      .optional(),
    courier_name: Joi.string().trim().max(100).optional().allow("", null),
    tracking_number: Joi.string().trim().max(100).optional().allow("", null),
    estimated_delivery_date: Joi.date().optional().allow(null, ""),
  }).or("status", "payment_status", "tracking_number", "courier_name", "estimated_delivery_date"),
});

/**
 * @desc Validate admin deleting order
 */
const admin_Delete_Order_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),
});

/**
 * @desc Validate admin creating order manually
 */
const adminCreateOrder_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    user_id: Joi.number().integer().positive().optional(),
    shipping_full_name: Joi.string().required(),
    shipping_phone: Joi.string().required(),
    shipping_address_line1: Joi.string().required(),
    shipping_city: Joi.string().required(),
    shipping_state: Joi.string().required(),
    payment_method: Joi.string().valid("cod", "esewa", "khalti", "bank_transfer").required(),
    items: Joi.array()
      .items(
        Joi.object({
          product_id: Joi.number().required(),
          quantity: Joi.number().required(),
        })
      )
      .min(1)
      .required(),
  }),
});



/**
 * -------------------------------------------- User Track Order Validation ---------------------------
 * @desc Track order using order number & tracking number (user)
 * @route POST /api/auth/orders/track/:order_number
 * @body tracking_number
 */

const user_Track_Order_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    order_number: Joi.string().trim().max(50).required().messages({
      "string.base": "Order number must be a string",
      "string.empty": "Order number is required",
      "any.required": "Order number is required",
    }),
  }),

  [Segments.BODY]: Joi.object({
    tracking_number: Joi.string().trim().max(100).required().messages({
      "string.base": "Tracking number must be a string",
      "string.empty": "Tracking number is required",
      "any.required": "Tracking number is required",
    }),
  }),
});

/**
 * @desc Validate query parameters for fetching notifications
 * @route GET /api/auth/notifications
 */
const get_Notifications_Validation = celebrate({
  [Segments.QUERY]: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(50).default(10),
    is_seen: Joi.string().valid("true", "false", "all").default("all"),
    type: Joi.string()
      .valid(
        "order",
        "payment",
        "system",
        "profile",
        "announcement",
        "security",
        "promotion",
        "message",
        "all",
      )
      .default("all"),
  }),
});

/**
 * @desc Validate params for deleting a notification
 * @route DELETE /api/auth/notifications/:id
 */
const delete_Notification_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),
});

/**
 * @desc Validate params for marking notification as seen
 * @route PATCH /api/auth/notifications/:id/seen
 */

const mark_Notification_Seen_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),
});

/**
 * @desc Validate affiliate external product creation
 */
const create_Affiliate_Product_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    product_name: Joi.string().trim().max(255).optional(),
    name: Joi.string().trim().max(255).optional(),
    product_description: Joi.string().trim().allow("").optional(),
    description: Joi.string().trim().allow("").optional(),
    product_link: Joi.string().uri().required(),
    provider_name: Joi.string().trim().max(100).allow("").optional(),
    product_price: Joi.number().precision(2).positive().allow(0).optional(),
    price: Joi.number().precision(2).positive().allow(0).optional(),
    image_url: Joi.string().uri().allow("").optional(),
    is_active: Joi.alternatives().try(Joi.string(), Joi.boolean(), Joi.number()).optional(),
    status: Joi.string().valid("active", "inactive").optional(),
  }).or("product_name", "name"),
});

/**
 * @desc Validate affiliate external product update
 */
const update_Affiliate_Product_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),
  [Segments.BODY]: Joi.object({
    product_name: Joi.string().trim().max(255).optional(),
    name: Joi.string().trim().max(255).optional(),
    product_description: Joi.string().trim().allow("").optional(),
    description: Joi.string().trim().allow("").optional(),
    product_link: Joi.string().uri().optional(),
    provider_name: Joi.string().trim().max(100).allow("").optional(),
    product_price: Joi.number().precision(2).positive().allow(0).optional(),
    price: Joi.number().precision(2).positive().allow(0).optional(),
    image_url: Joi.string().uri().allow("").optional(),
    is_active: Joi.alternatives().try(Joi.string(), Joi.boolean(), Joi.number()).optional(),
    status: Joi.string().valid("active", "inactive").optional(),
  }).min(1),
});

/**
 * @desc Validate tracking click
 */
const track_Affiliate_Click_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),
});

/**
 * @desc Validate URL shortening request
 */
const shorten_URL_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    original_url: Joi.string().uri().required().messages({
      "string.uri": "Please enter a valid URL.",
      "any.required": "Original URL is required.",
    }),
  }),
});

/**
 * @desc Validate URL redirection (token in params)
 */
const redirect_URL_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    token: Joi.string().alphanum().min(3).max(20).required(),
  }),
});

/**
 * @desc Validate subscription plan creation (admin)
 */
const create_Subscription_Plan_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    name: Joi.string().trim().max(100).required(),
    description: Joi.string().trim().allow("").optional(),
    price_monthly: Joi.number().min(0).required(),
    price_quarterly: Joi.number().min(0).optional(),
    price_yearly: Joi.number().min(0).required(),
    features: Joi.array().items(Joi.string()).optional(),
    discount_percent: Joi.number().min(0).max(100).default(0),
    status: Joi.string().valid("active", "inactive").optional().default("active"),
    plan_limits: Joi.object({
      max_shortness_links: Joi.number().integer().min(0).optional(),
      max_products: Joi.number().integer().min(0).optional(),
      max_affiliate_links: Joi.number().integer().min(0).optional(),
      profile_ads_space: Joi.boolean().optional(),
    }).optional(),
  }),
});

/**
 * @desc Validate subscription plan update (admin)
 */
const update_Subscription_Plan_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),
  [Segments.BODY]: Joi.object({
    name: Joi.string().trim().max(100).optional(),
    description: Joi.string().trim().allow("").optional(),
    price_monthly: Joi.number().min(0).optional(),
    price_quarterly: Joi.number().min(0).optional().allow(null, ""),
    price_yearly: Joi.number().min(0).optional(),
    features: Joi.array().items(Joi.string()).optional(),
    discount_percent: Joi.number().min(0).max(100).optional(),
    status: Joi.string().valid("active", "inactive").optional(),
    plan_limits: Joi.object({
      max_shortness_links: Joi.number().integer().min(0).optional(),
      max_products: Joi.number().integer().min(0).optional(),
      max_affiliate_links: Joi.number().integer().min(0).optional(),
      profile_ads_space: Joi.boolean().optional(),
    }).optional(),
  }).min(1),
});

/**
 * @desc Validate subscription purchase request (affiliate)
 */
const purchase_Subscription_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    plan_id: Joi.number().integer().positive().required(),
    billing_cycle: Joi.string().valid('monthly', 'quarterly', 'yearly').required(),
    amount_paid: Joi.number().positive().required(),
    payment_method: Joi.string().valid('esewa', 'khalti', 'bank_transfer').required(),
    contact_email: Joi.string().email().required(),
  }),
});

/**
 * @desc Validate subscription approval (admin)
 */
const approve_Subscription_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),
  [Segments.BODY]: Joi.object({
    status: Joi.string().valid('approved', 'rejected').required(),
    admin_note: Joi.string().trim().allow("").optional(),
  }),
});

/**
 * -------------------------------------------- Admin Dashboard Revenue History Validation ---------------------------
 * @desc Get revenue & order history for dashboard (admin)
 * @route GET /api/auth/admin/dashboard/weekly-comparison
 * @route GET /api/auth/admin/dashboard/revenue-history
 * @route GET /api/auth/admin/dashboard/stats
 * @query filter = week | month | year | all
 */

const admin_Dashboard_stats_Validation = celebrate({
  [Segments.QUERY]: Joi.object({
    filter: Joi.string()
      .valid("week", "month", "year", "all")
      .default("month")
      .messages({
        "any.only": "Filter must be one of week, month, year, or all",
        "string.base": "Filter must be a string",
      }),
  }),
});

//-------------------------------------------- Get Subscriber --------------------------------

/**
 * @desc Get all newsletter subscribers with pagination, search, and filters
 * @route GET /api/auth/newsletter?page=1&limit=10&search=&status=all
 */

const get_All_Subscribers_Validation = celebrate({
  [Segments.QUERY]: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    search: Joi.string().allow("").optional(),
    status: Joi.string()
      .valid("all", "subscribed", "unsubscribed")
      .default("all"),
  }),
});

//-------------------------------------------- Add Subscriber --------------------------------
/**
 * @desc Validation: Add a new subscriber
 * @route POST /api/auth/newsletter
 * @body email (required, valid email), user_id = can be null
 */
const add_Subscriber_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    email: Joi.string().trim().email().required().messages({
      "any.required": "Email is required.",
      "string.empty": "Email cannot be empty.",
      "string.email": "Invalid email format.",
    }),
    user_id: Joi.number().integer().positive().allow(null).optional(),
  }),
});

//-------------------------------------------- Update Subscription Status --------------------------------
/**
 * @desc Validation: Update newsletter status
 * @route PUT /api/auth/newsletter/status
 * @body email (required)
 *       status (required: subscribed | unsubscribed)
 */
const update_Newsletter_Status_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    email: Joi.string().email().required().messages({
      "any.required": "Email is required.",
      "string.email": "Invalid email format.",
    }),
    status: Joi.string()
      .valid("subscribed", "unsubscribed")
      .required()
      .messages({
        "any.required": "Status is required.",
        "any.only": "Status must be either 'subscribed' or 'unsubscribed'.",
      }),
  }),
});

//-------------------------------------------- Unsubscribe from Newsletter --------------------------------
/**
 * @desc Validation: Unsubscribe from newsletter
 * @route POST /api/auth/newsletter/unsubscribe
 * @body email (required)
 */
const unsubscribe_Newsletter_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    email: Joi.string().email().required().messages({
      "any.required": "Email is required.",
      "string.email": "Invalid email format.",
      "string.empty": "Email cannot be empty.",
    }),
  }),
});

//-------------------------------------------- Unsubscribe from All Communications --------------------------------
/**
 * @desc Validation: Unsubscribe from all promotional communications
 * @route POST /api/auth/newsletter/unsubscribe-all
 * @body email (required)
 */
const unsubscribe_All_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    email: Joi.string().email().required().messages({
      "any.required": "Email is required.",
      "string.email": "Invalid email format.",
      "string.empty": "Email cannot be empty.",
    }),
  }),
});

//-------------------------------------------- Delete Subscriber --------------------------------
/**
 * @desc Validation: Delete subscriber
 * @route DELETE /api/auth/newsletter
 * @body email (required)
 */
const delete_Subscriber_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    email: Joi.string().email().required().messages({
      "any.required": "Email is required.",
      "string.email": "Invalid email format.",
    }),
  }),
});

//-------------------------------------------- Send Email to Subscriber --------------------------------
/**
 * @desc Validation: Send email to single subscriber
 * @route POST /api/auth/newsletter/send
 * @body email, subject, message (required), attachments (optional)
 */
const send_Newsletter_Email_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    email: Joi.string().email().required().messages({
      "any.required": "Email is required.",
      "string.email": "Invalid email address.",
    }),
    subject: Joi.string().required().trim().messages({
      "any.required": "Subject is required.",
      "string.empty": "Subject cannot be empty.",
    }),
    message: Joi.string().required().trim().messages({
      "any.required": "Message is required.",
      "string.empty": "Message cannot be empty.",
    }),
  }),
});

//-------------------------------------------- Send Email to All Subscribers --------------------------------
/**
 * @desc Validation: Send email to all subscribed users
 * @route POST /api/auth/newsletter/send/all
 * @body subject, message (required)
 */
const send_All_Subscribers_Email_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    subject: Joi.string().trim().required().messages({
      "any.required": "Subject is required.",
      "string.empty": "Subject cannot be empty.",
    }),
    message: Joi.string().trim().required().messages({
      "any.required": "Message is required.",
      "string.empty": "Message cannot be empty.",
    }),
  }),
});

//=========================================================================================
//  BULK NOTIFICATION VALIDATIONS
//=========================================================================================

/**
 *
 * @desc Validation: Send bulk notifications to multiple users
 * @route POST /api/auth/notifications/noti/send/users
 */

/**
 * Validate bulk notification to users
 */
const bulkNotificationUsers_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    user_ids: Joi.array()
      .items(Joi.number().integer().positive())
      .min(1)
      .required()
      .messages({
        "any.required": "User IDs are required.",
        "array.base": "User IDs must be an array.",
        "array.min": "At least one user ID is required.",
        "number.base": "Each user ID must be a number.",
        "number.integer": "Each user ID must be an integer.",
        "number.positive": "Each user ID must be positive.",
      }),
    subject: Joi.string().trim().min(3).max(200).required().messages({
      "any.required": "Subject is required.",
      "string.empty": "Subject cannot be empty.",
      "string.min": "Subject must be at least 3 characters.",
      "string.max": "Subject must not exceed 200 characters.",
    }),
    message: Joi.string().trim().min(5).max(1000).required().messages({
      "any.required": "Message is required.",
      "string.empty": "Message cannot be empty.",
      "string.min": "Message must be at least 5 characters.",
      "string.max": "Message must not exceed 1000 characters.",
    }),
    link: Joi.string().uri().allow(null, "").optional().messages({
      "string.uri": "Link must be a valid URL.",
    }),
    icon: Joi.string().trim().max(50).optional().default("fa-regular fa-bell"),
    type: Joi.string()
      .valid("announcement", "promotion", "update", "alert")
      .optional()
      .default("announcement")
      .messages({
        "any.only":
          "Type must be one of: announcement, promotion, update, alert.",
      }),
  }),
});

//-------------------------------------------- Bulk Notification to Roles --------------------------------
/**
 * @desc Validation: Send bulk notifications to roles
 * @route POST /api/auth/notifications/role/send/users
 */

const bulkNotificationRoles_Validation = celebrate({
  [Segments.BODY]: Joi.object({
    roles: Joi.array()
      .items(Joi.string().valid("admin", "affiliate"))
      .min(1)
      .required()
      .messages({
        "any.required": "Roles are required.",
        "array.base": "Roles must be an array.",
        "array.min": "At least one role is required.",
        "any.only": "Each role must be one of: admin, affiliate.",
      }),
    subject: Joi.string().trim().min(3).max(200).required().messages({
      "any.required": "Subject is required.",
      "string.empty": "Subject cannot be empty.",
      "string.min": "Subject must be at least 3 characters.",
      "string.max": "Subject must not exceed 200 characters.",
    }),
    message: Joi.string().trim().min(5).max(1000).required().messages({
      "any.required": "Message is required.",
      "string.empty": "Message cannot be empty.",
      "string.min": "Message must be at least 5 characters.",
      "string.max": "Message must not exceed 1000 characters.",
    }),
    link: Joi.string().uri().allow(null, "").optional().messages({
      "string.uri": "Link must be a valid URL.",
    }),
    icon: Joi.string().trim().max(50).optional().default("fa-regular fa-bell"),
    type: Joi.string()
      .valid("announcement", "promotion", "update", "alert")
      .optional()
      .default("announcement")
      .messages({
        "any.only":
          "Type must be one of: announcement, promotion, update, alert.",
      }),
  }),
});

/**
 * @desc Validate chat history request
 */
const get_Chat_History_Validation = celebrate({
  [Segments.PARAMS]: Joi.object({
    partner_id: Joi.number().integer().positive().required(),
  }),
});

/**
 * @desc Validate partners fetch (usually just query params)
 */
const get_Chat_Partners_Validation = celebrate({
  [Segments.QUERY]: Joi.object({
    search: Joi.string().allow("").optional(),
  }),
});

// ============================================================================
// EXPORTS
// ============================================================================
export {
  // Login / Register
  signup_Validation,
  signIn_Validation,
  email_Validation,
  email_OTP_Validation,
  reset_Password_Validation,
  password_change_validation,

  //Users Management
  update_Profile_Validation,
  update_Profile_Page_Validation,
  get_All_Users_Validation,
  update_User_Validation,
  delete_User_Validation,

  // Product validations
  get_All_Products_Validation,
  get_Product_By_Name_Id_Validation,
  get_Product_By_Id_Validation,
  create_Product_Validation,
  update_Product_Validation,
  delete_Product_Validation,

  //Product Reviews
  submitRating_Validation,
  createComment_Validation,
  getComments_Validation,
  deleteComment_Validation,
  loadMoreReplies_Validation,
  getReplyCount_Validation,

  // Variant validations
  create_Variant_Validation,
  update_Variant_Validation,
  get_Product_Variants_Validation,
  get_Variant_By_Id_Validation,
  get_All_Variants_Validation,
  delete_Variant_Validation,

  //Category Management
  get_All_Categories_Validation,
  get_Categories_Name_Validation,
  create_Category_Validation,
  update_Category_Validation,
  delete_Category_Validation,

  //Ads Management
  get_All_Banners_Validation,
  create_Banner_Validation,
  update_Banner_Validation,
  delete_Banner_Validation,

  //Sliders Management
  get_All_Sliders_Validation,
  create_Slider_Validation,
  delete_Slider_Validation,
  update_Slider_Validation,

  // Order Management
  checkout_Validation,
  get_My_Orders_Validation,
  order_Id_Validation,
  cancel_Order_Validation,
  admin_Get_Orders_Validation,
  admin_Update_Order_Status_Validation,
  admin_Delete_Order_Validation,
  adminCreateOrder_Validation,
  user_Track_Order_Validation,

  // Revoke Session
  Revoke_Session_Validation,

  // 2FA Validation
  OTP_Setup_Validation,
  verify_OTP_Setup_Validation,
  disable_2FA_Validation,
  disable_2FA_REQ_Validation,

  // Cart & Wishlsit  Validation
  add_To_Cart_Validation,
  remove_From_Cart_Validation,
  update_Cart_Quantity_Validation,
  remove_From_Wishlist_Validation,
  add_To_Wishlist_Validation,

  //Notification Validation
  get_Notifications_Validation,
  delete_Notification_Validation,
  mark_Notification_Seen_Validation,

  // Affiliate External Products & Analytics
  create_Affiliate_Product_Validation,
  update_Affiliate_Product_Validation,
  track_Affiliate_Click_Validation,
  shorten_URL_Validation,
  redirect_URL_Validation,
  create_Subscription_Plan_Validation,
  update_Subscription_Plan_Validation,
  purchase_Subscription_Validation,
  approve_Subscription_Validation,

  //Dashboard Stats Validation
  admin_Dashboard_stats_Validation, //Using for client too

  //Marketing Validation
  add_Subscriber_Validation,
  update_Newsletter_Status_Validation,
  delete_Subscriber_Validation,
  send_Newsletter_Email_Validation,
  send_All_Subscribers_Email_Validation,
  bulkNotificationUsers_Validation,
  bulkNotificationRoles_Validation,
  get_All_Subscribers_Validation,
  unsubscribe_Newsletter_Validation,
  unsubscribe_All_Validation,

  // Chat Validation
  get_Chat_History_Validation,
  get_Chat_Partners_Validation,
};
