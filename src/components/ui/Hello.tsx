import React from 'react';
import { Link } from 'react-router-dom';

import { Card } from '../common/Card';

import SEO from './SEO';
import '../../styles/Hello.css';

function Hello() {
  return (
    <div className='hello-page'>
      <SEO
        title='Hello - Joseph Swanson | Tron Swan'
        description='Connect with Joseph Swanson, Staff DevOps Engineer @ Demandbase. Developer experience, platforms, and the path from code to production. Based in Bozeman, Montana.'
        keywords='Joseph Swanson, software engineer, Demandbase, DevX, CI/CD, IaC, AI, React, Montana, Bozeman'
        url='/hello'
      />

      <div className='hello-content'>
        <h1 className='page-title hello-title' data-testid='hello-title'>
          hello
        </h1>
        <p className='hello-subtitle'>joseph swanson</p>

        <Card className='hello-card'>
          <div className='hello-description'>
            <p>staff devops engineer @ demandbase</p>
            <p>
              developer experience, platforms, and the path from code to
              production.
            </p>
            <p>bozeman, montana</p>
          </div>

          <div className='hello-links'>
            <a
              className='hello-link'
              href='https://www.linkedin.com/in/joseph-swanson-11092758/'
              target='_blank'
              rel='noopener noreferrer'
              aria-label="Joseph Swanson's LinkedIn"
            >
              linkedin ↗
            </a>

            <a
              className='hello-link'
              href='https://github.com/swantron'
              target='_blank'
              rel='noopener noreferrer'
              aria-label="Joseph's GitHub"
            >
              github ↗
            </a>

            <Link className='hello-link' to='/resume' aria-label='Resume'>
              resume
            </Link>

            <a
              className='hello-link'
              href='https://swantron.com'
              target='_blank'
              rel='noopener noreferrer'
              aria-label='swantron.com, the original blog'
            >
              swantron.com ↗
            </a>
          </div>
        </Card>

        <div className='hello-info'>
          <p className='building-learning-text'>
            building / deploying / learning
          </p>
        </div>
      </div>
    </div>
  );
}

export default Hello;
