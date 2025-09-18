# Data Folder

This folder contains the JSON data files used by the salary interface application.

## How to Use

1. **Place your JSON file here**: Simply copy your `salary_report_*.json` file into this folder
2. **Rename it**: Rename the file to `salary_report.json` (or update the path in `src/lib/salaryService.ts`)
3. **Restart the app**: The application will automatically read from this location

## File Structure

```
public/
└── data/
    ├── README.md (this file)
    └── salary_report.json (your salary data file)
```

## Supported File Names

The application currently looks for:
- `salary_report.json` (default)

To use a different filename, update the path in `src/lib/salaryService.ts`:
```typescript
const response = await fetch('/data/your_filename.json');
```

## File Format

The JSON file should follow the salary report structure defined in `src/types/salary.ts`:
- `report_info`: Report metadata
- `employees`: Array of employee data with weeks and days
- Each day should contain planning and pointage salary breakdowns

## Notes

- Files in the `public/data/` folder are served statically by Next.js
- The application caches the data after first load for better performance
- Make sure your JSON file is valid and follows the expected structure
