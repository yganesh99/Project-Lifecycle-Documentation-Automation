export const mockProjects = [
  {
    id: '1',
    name: 'Website Redesign',
    description: 'Complete redesign of company website',
    status: 'In Progress',
    createdDate: '2024-01-15',
    documents: [
      {
        id: 'd1',
        name: 'Requirements Document',
        stage: 'Planning',
        status: 'Completed',
        dueDate: '2024-02-01',
        owner: 'john@company.com',
        driveLink: '#'
      },
      {
        id: 'd2',
        name: 'Design Mockups',
        stage: 'Design',
        status: 'In Progress',
        dueDate: '2024-02-15',
        owner: 'sarah@company.com',
        driveLink: '#'
      },
      {
        id: 'd3',
        name: 'Development Plan',
        stage: 'Development',
        status: 'Pending',
        dueDate: '2024-03-01',
        owner: 'dev-team@company.com',
        driveLink: '#'
      },
      {
        id: 'd4',
        name: 'Testing Document',
        stage: 'Testing',
        status: 'Pending',
        dueDate: '2024-03-15',
        owner: 'qa@company.com',
        driveLink: '#'
      }
    ]
  },
  {
    id: '2',
    name: 'Mobile App Launch',
    description: 'Native iOS and Android app development',
    status: 'Pending',
    createdDate: '2024-02-01',
    documents: [
      {
        id: 'd5',
        name: 'Product Specification',
        stage: 'Planning',
        status: 'In Progress',
        dueDate: '2024-02-20',
        owner: 'product@company.com',
        driveLink: '#'
      }
    ]
  },
  {
    id: '3',
    name: 'Infrastructure Migration',
    description: 'Move to cloud infrastructure',
    status: 'Completed',
    createdDate: '2023-12-01',
    documents: [
      {
        id: 'd6',
        name: 'Infrastructure Plan',
        stage: 'Planning',
        status: 'Completed',
        dueDate: '2024-01-10',
        owner: 'ops@company.com',
        driveLink: '#'
      }
    ]
  }
];

export const mockRoles = [
  {
    id: 'r1',
    name: 'Project Manager',
    emails: ['pm1@company.com', 'pm2@company.com'],
    status: 'Active'
  },
  {
    id: 'r2',
    name: 'Technical Lead',
    emails: ['tech-lead@company.com'],
    status: 'Active'
  },
  {
    id: 'r3',
    name: 'Quality Assurance',
    emails: ['qa1@company.com', 'qa2@company.com'],
    status: 'Inactive'
  },
  {
    id: 'r4',
    name: 'Business Analyst',
    emails: ['analyst@company.com'],
    status: 'Active'
  }
];

export const mockStages = [
  {
    id: 's1',
    name: 'Planning',
    order: 1,
    responsibilityType: 'Role',
    responsibilityValue: 'r2'
  },
  {
    id: 's2',
    name: 'Design',
    order: 2,
    responsibilityType: 'Email',
    responsibilityValue: 'design@company.com'
  },
  {
    id: 's3',
    name: 'Development',
    order: 3,
    responsibilityType: 'Role',
    responsibilityValue: 'r2'
  },
  {
    id: 's4',
    name: 'Testing',
    order: 4,
    responsibilityType: 'Role',
    responsibilityValue: 'r3'
  },
  {
    id: 's5',
    name: 'Deployment',
    order: 5,
    responsibilityType: 'Role',
    responsibilityValue: 'r2'
  }
];

export const mockTemplates = [
  {
    id: 't1',
    name: 'Project Initiation Document',
    stage: 's1',
    stageName: 'Planning',
    defaultDueDays: 5,
    driveLink: '#'
  },
  {
    id: 't2',
    name: 'Design Specification',
    stage: 's2',
    stageName: 'Design',
    defaultDueDays: 10,
    driveLink: '#'
  },
  {
    id: 't3',
    name: 'Technical Implementation Guide',
    stage: 's3',
    stageName: 'Development',
    defaultDueDays: 15,
    driveLink: '#'
  },
  {
    id: 't4',
    name: 'Test Plan and Results',
    stage: 's4',
    stageName: 'Testing',
    defaultDueDays: 7,
    driveLink: '#'
  },
  {
    id: 't5',
    name: 'Deployment Checklist',
    stage: 's5',
    stageName: 'Deployment',
    defaultDueDays: 3,
    driveLink: '#'
  }
];

export const mockReminderSettings = {
  offsetDays: 3,
  escalationEnabled: true,
  lastReminderSent: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
};

export const mockObservability = {
  lastAutomationRun: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  lastAutomationStatus: 'Success',
  failedDocuments: [
    {
      id: 'fail1',
      projectName: 'Mobile App Launch',
      documentName: 'API Documentation',
      stage: 'Development',
      failureReason: 'Template file not found in Drive'
    }
  ],
  lastReminderSent: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
};
