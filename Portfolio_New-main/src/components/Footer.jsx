import React from 'react'
import { FaEnvelope, FaGithub, FaHeart, FaLinkedin, FaWhatsapp } from 'react-icons/fa'

const Footer = () => {
    const currentYear = new Date().getFullYear()
    return (
        <footer className='border-t bg-linear-to-br from-red-400 to-white dark:bg-linear-to-br dark:from-red-950 dark:to-black py-6 px-4'>
            <div className='container mx-auto flex flex-col sm:flex-row justify-between items-center gap-4'>
                <div>
                    <h3 className='text-xl text-red-500 font-bold dark:text-red-400'>
                        Aman Saini
                    </h3>
                    <p className='text-xs'>Frontend Developer | React.js</p>
                </div>

                <div className='flex gap-4'>
                    {/* <a
                        href="https://github.com/YOUR-GITHUB-USERNAME"
                        target='_blank'
                        rel='noreferrer'
                        className='hover:text-amber-50 transition-colors'
                    >
                        <FaGithub size={20} />
                    </a> */}
                    <a
                        href="https://www.linkedin.com/in/aman-saini12"
                        target='_blank'
                        rel='noreferrer'
                        className='hover:text-blue-800 transition-colors'
                    >
                        <FaLinkedin size={20} />
                    </a>
                    <a
                        href="mailto:amansaini10012001@gmail.com"
                        className='hover:text-red-500 transition-colors'
                    >
                        <FaEnvelope size={20} />
                    </a>
                    <a
                        href="https://wa.me/919817572346"
                        target='_blank'
                        rel='noreferrer'
                        className='hover:text-green-500 transition-colors'
                    >
                        <FaWhatsapp size={20} />
                    </a>
                </div>

                <p className='text-xs flex items-center gap-1'>
                    {currentYear} Made With <FaHeart className='text-red-500' /> by
                    <span className='font-semibold text-red-500'>
                        Aman Saini
                    </span>
                </p>
            </div>
            <div className='h-24'></div>
        </footer>
    )
}

export default Footer