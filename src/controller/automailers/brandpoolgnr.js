import {uploadFileToS3} from '../../services/gainer/uploadtoS3.js'
import { connectDB } from '../../db/db.js';
import sql from 'mssql';
import 'dotenv/config';
import fs from 'fs';
import { AjaxBrandPoolMail, BrandPoolStatusMail, Honda2WBrandPoolMail, Honda4WBrandPoolMail, tatacvBrandPoolMail , transporter} from '../../utils/mailservice.js';
import { BrandPoolQuery, Honda4W_Brand_Pool_Query, PC_NM_Pool_Mailer } from '../../models/BrandPoolQuery.js';
import { exportAndCheckSize } from '../../utils/BrandPool.js';



// async function TATA_PCBU_BrandPool_AutoMailer(req,res) {
//   try {

//   await connectDB();
//   const result = await exportAndCheckSize({query: PC_NM_Pool_Mailer,
//   filenamePrefix: 'TATA_PC'});

//     if (!result.success) {
//       console.error(`Export failed: ${result.message}`);
//       return;
//     }

//     const s3Url = await uploadFileToS3(result.outputZipPath, process.env.S3_BUCKET3_NAME, result.s3Key);
//     console.log(`Download URL (valid 7 Days): ${s3Url}`);

//     const date = new Date().toISOString().slice(0, 10);
//     const mailOptions = tatacvBrandPoolMail(date,s3Url);

//     transporter.sendMail(mailOptions, (error, info) => {
//       if (error) {
//         console.error("❌ Mail failed:", error.message);
//         return;
//       }
//       console.log(`📧 Mail sent: ${info.response}`);
//       return res.status(200).send(`📧 Mail sent: ${info.response}`)
//     });
    

//   } catch (err) {
//     console.error('❌ Unexpected error:', err.message);
//     return res.status(500).send(`❌ Unexpected error: ${err.message}`)
//   } finally {
//     await sql.close(); 
//   }
// }

// async function Honda_4W_BrandPool_AutoMailer(req,res) {
//   try {

//   await connectDB();
//   const result = await exportAndCheckSize({query: Honda4W_Brand_Pool_Query,
//   filenamePrefix: 'Honda_4W'});

//     if (!result.success) {
//       console.error(`Export failed: ${result.message}`);
//       return;
//     }

//     const s3Url = await uploadFileToS3(result.outputZipPath, process.env.S3_BUCKET3_NAME, result.s3Key);
//     console.log(`Download URL (valid 7 Days): ${s3Url}`);

//     const date = new Date().toISOString().slice(0, 10);
//     const mailOptions = Honda4WBrandPoolMail(date,s3Url);

//     transporter.sendMail(mailOptions, (error, info) => {
//       if (error) {
//         console.error("❌ Mail failed:", error.message);
//         return;
//       }
//       console.log(`📧 Mail sent: ${info.response}`);
//       return res.status(200).send(`📧 Mail sent: ${info.response}`)
//     });
    
    

//   } catch (err) {
//     console.error('❌ Unexpected error:', err.message);
//     return res.status(200).send(`❌ Unexpected error: ${err.message}`)
//   } finally {
//     await sql.close(); 
//   }
// }

// async function AJAX_BrandPool_AutoMailer(req,res) {
//   try {

//   await connectDB();
//   const result = await exportAndCheckSize({query: BrandPoolQuery(57),
//   filenamePrefix: 'AJAX'});

//     if (!result.success) {
//       console.error(`Export failed: ${result.message}`);
//       return;
//     }

//     const s3Url = await uploadFileToS3(result.outputZipPath, process.env.S3_BUCKET3_NAME, result.s3Key);
//     console.log(`Download URL (valid 7 Days): ${s3Url}`);

//     const date = new Date().toISOString().slice(0, 10);
//     const mailOptions = AjaxBrandPoolMail(date,s3Url);

//     transporter.sendMail(mailOptions, (error, info) => {
//       if (error) {
//         console.error("❌ Mail failed:", error.message);
//         return;
//       }
//       console.log(`📧 Mail sent: ${info.response}`);
//       return res.status(200).send(`📧 Mail sent: ${info.response}`)
//     });
    
    

//   } catch (err) {
//     console.error('❌ Unexpected error:', err.message);
//     return res.status(200).send(`❌ Unexpected error: ${err.message}`)
//   } finally {
//     await sql.close(); 
//   }
// }

// async function Honda_2W_BrandPool_AutoMailer(req,res) {
//   try {

//   await connectDB();
//   const result = await exportAndCheckSize({query: BrandPoolQuery(22),
//   filenamePrefix: 'Honda_2W'});

//     if (!result.success) {
//       console.error(`Export failed: ${result.message}`);
//       return;
//     }

//     const s3Url = await uploadFileToS3(result.outputZipPath, process.env.S3_BUCKET3_NAME, result.s3Key);
//     console.log(`Download URL (valid 7 Days): ${s3Url}`);

//     const date = new Date().toISOString().slice(0, 10);
//     const mailOptions = Honda2WBrandPoolMail(date,s3Url);

//     transporter.sendMail(mailOptions, (error, info) => {
//       if (error) {
//         console.error("❌ Mail failed:", error.message);
//         return;
//       }
//       console.log(`📧 Mail sent: ${info.response}`);
//       return res.status(200).send(`📧 Mail sent: ${info.response}`)
//     });
    
    

//   } catch (err) {
//     console.error('❌ Unexpected error:', err.message);
//     return res.status(200).send(`❌ Unexpected error: ${err.message}`)
//   } finally {
//     await sql.close(); 
//   }
// }


async function processBrandPoolMailer({
  brand,
  query,
  filenamePrefix,
  mailTemplate
}) {
  try {
    const result = await exportAndCheckSize({
      query,
      filenamePrefix
    });

    if (!result.success) {
      throw new Error(result.message);
    }

    const s3Url = await uploadFileToS3(
      result.outputZipPath,
      process.env.S3_BUCKET3_NAME,
      result.s3Key
    );
    if(s3Url){
      fs.unlinkSync(result.outputZipPath)
    }
    const date = new Date().toISOString().slice(0, 10);

    const mailOptions = mailTemplate(date, s3Url);

    const info = await transporter.sendMail(mailOptions);

    console.log(`✅ ${brand}: Mail sent`);

    return {
      brand,
      success: true,
      message: info.response
    };

  } catch (error) {
    console.error(`❌ ${brand}: ${error.message}`);

    return {
      brand,
      success: false,
      message: error.message
    };
  }
}

async function TATA_PCBU_BrandPool_AutoMailer() {
  return processBrandPoolMailer({
    brand: 'TATA PCBU',
    query: PC_NM_Pool_Mailer,
    filenamePrefix: 'TATA_PC',
    mailTemplate: tatacvBrandPoolMail
  });
}

async function Honda_4W_BrandPool_AutoMailer() {
  return processBrandPoolMailer({
    brand: 'Honda 4W',
    query: Honda4W_Brand_Pool_Query,
    filenamePrefix: 'Honda_4W',
    mailTemplate: Honda4WBrandPoolMail
  });
}

async function AJAX_BrandPool_AutoMailer() {
  return processBrandPoolMailer({
    brand: 'AJAX',
    query: BrandPoolQuery(57),
    filenamePrefix: 'AJAX',
    mailTemplate: AjaxBrandPoolMail
  });
}

async function Honda_2W_BrandPool_AutoMailer() {
  return processBrandPoolMailer({
    brand: 'Honda 2W',
    query: BrandPoolQuery(22),
    filenamePrefix: 'Honda_2W',
    mailTemplate: Honda2WBrandPoolMail
  });
}

async function BrandPoolAutoMailerAllBrand(req, res) {
  let results;
  try {
    await connectDB();

     results = await Promise.all([
      TATA_PCBU_BrandPool_AutoMailer(),
      Honda_4W_BrandPool_AutoMailer(),
      AJAX_BrandPool_AutoMailer(),
      Honda_2W_BrandPool_AutoMailer()
    ]);

    const successful = results.filter(x => x.success).length;
    const failed = results.filter(x => !x.success).length;

    return res.status(failed === results.length ? 500 : 200).json({
      success: failed === 0,
      total: results.length,
      successful,
      failed,
      results
    });

  } catch (error) {
    console.error("❌ Unexpected error:", error.message);
    
    return res.status(500).json({
      success: false,
      message: error.message
    });

  } finally {
    await sql.close();
    const date = new Date().toISOString().slice(0, 10);
    const mailOptions = BrandPoolStatusMail(date, JSON.stringify(results));
    await transporter.sendMail(mailOptions);

  }
}
export {TATA_PCBU_BrandPool_AutoMailer,Honda_4W_BrandPool_AutoMailer,AJAX_BrandPool_AutoMailer,Honda_2W_BrandPool_AutoMailer,BrandPoolAutoMailerAllBrand}