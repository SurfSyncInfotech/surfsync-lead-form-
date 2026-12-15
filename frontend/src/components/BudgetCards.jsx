import React from 'react';
import { motion } from 'framer-motion';
import { LuCheck } from 'react-icons/lu';
import { useT } from '../i18n.js';

const TAGS = ['Starter', 'Growth', 'Business', 'Premium'];
const rise = { initial: { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0, transition: { duration: 0.3 } } };

// Shows "₹25,000 – ₹50,000" as a big figure; the saved value stays the full original text.
function Price({ text }) {
  const t = useT();
  const [from, to] = text.split(' – ');
  return to
    ? <span className="price"><b>{from}</b><small>{t('to')} {to}</small></span>
    : <span className="price"><b>{from.replace('+', '')}</b><small>{t('and above')}</small></span>;
}

export default function BudgetCards({ options, icons, value, onPick }) {
  const t = useT();
  return (
    <motion.div variants={{ animate: { transition: { staggerChildren: 0.04 } } }} className="budgets">
      {options.map((o, i) => {
        const Icon = icons[i];
        return (
          <motion.button key={o} variants={rise} whileHover={{ y: -5 }} whileTap={{ scale: 0.97 }}
            className={`budget ${value === o ? 'on' : ''}`} onClick={() => onPick(o)} aria-pressed={value === o}>
            <span className="b-top"><span className="b-ico"><Icon /></span><em>{t(TAGS[i])}</em></span>
            <Price text={o} />
            <span className="meter">{TAGS.map((tag, k) => <i key={tag} className={k <= i ? 'f' : ''} />)}</span>
            <span className="b-tick"><LuCheck /></span>
          </motion.button>
        );
      })}
    </motion.div>
  );
}
