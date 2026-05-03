/************************************************
 * @파일명     : trprInqInsertPop.js
 * @프로그램명 : 대상자 등록 팝업 
 * @작성자     : Yoo.Chi.Hoon
 * @작성일자   : 2022. 6. 30. 오전 10:33:02
 * @수정로그 
 * [2022.8.10. Cha.Yoon.Hee 디자인 수정]
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
//var vsSysMenuNo = app.getRootAppInstance().lookup("cmbUserWork").value; // 시스템메뉴번호
var vsFormat = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat); // 오늘일자
var vsToday = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
var vsCurrentYear = moment().subtract(0, "months").format("YYYY"); // 올해연도(YYYY)
var vsCurrentMonth = moment().subtract(0, "months").format("MM"); // 올해월(MM)
var vsCurrentDay = moment().subtract(0, "months").format("DD"); // 오늘일자(DD)

var userId = util.Auth.getUserInfo(app, "USER_ID"); // 사용자ID
var userNm = util.Auth.getUserInfo(app, "USER_NM"); // 사용자명
var userContacts = util.Auth.getUserInfo(app, "AGENCY_CONTACTS"); // 권한목록
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD"); // 단위업무
var untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무

var msCrudType = ""; // step에 따른 탭 상태
var vsTrprInfoNo = ""; // 대상자정보번호(TR)
var unitCodeNm = ""; // 주민번호 필수여부단위업무구분명
var arrCttpcInfoCotrolId = ["cmnMblTelNo", "cmnTelNo", "cmnSnsInfo", "cmnEmailAddr"];
var arrCttpcInfoBindMapId = ["TRPR_TELNO", "MBL_TELNO", "EML_ADDR", "SNS_SE_CD", "MSNGR_ID"]; // 연락처정보 바인딩 맵

var sCaseMng = "";
var sCaseTrprType = "";

// 중복조회
var vsTrprNmCnt = "";
var vsRrnoCnt = "";
var vsTrprTelnoCnt = "";
var vsMblTelnoCnt = "";
var vsEmlAddrCnt = "";
var vsMsngrIdCnt = "";

// 2022-10-17 YOO.CHI.HOON 발굴대상자 사진등록  
var sPrcsSe = ""; // 처리구분(READ:사진만 확인가능, WRITE:사진등록 가능)
var trprPhtoAtfion = ""; // 저장된 발굴대상자 사진첨부파일번호
var sAtfino = ""; // 파일첨부번호

// 2022-12-02 미확인 버튼 추가
var chgCnt = 0;

// 2022-07-05 YOO.CHI.HOON user 정보 추가 ( 등록시 담당자정보 셋팅 )
var enfsnNo = util.Auth.getUserInfo(app, "ENFSN_NO"); // 종사자 번호
var instNm = util.Auth.getUserInfo(app, "INST_NM"); // 기관명
var instNo = util.Auth.getUserInfo(app, "INST_NO"); // 기관 번호

// 2023-05-08 개인식별 중복여부로 저장 후 개인식별 팝업 오픈
var iCntSum = 0;

//=================================================================================
// [Function]
//================================================================================= 
/**
 * 상세 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDetail(psStatus) {
    
    if(psStatus == undefined || psStatus == null){
        psStatus = "read";
    }    
    
    //조회 서브미션 호출
    util.Submit.send(app, "subDetail", function(pbSuccess) {
        
        if (pbSuccess) {
            
            app.lookup("dmDetail").setValue("TYPE", "u");
            
            // 개인정보업로드 파일 조회            
            app.lookup("cmnMultifileUpload1").getFiles();
            
            // 발굴대상자 사진첨부파일번호 조회
            var sTrprPhotoAtfino = app.lookup("dmDetail").getValue("TRPR_PHOTO_ATFINO");
            if (sTrprPhotoAtfino != null || sTrprPhotoAtfino != "" || sTrprPhotoAtfino != undefined) {
                trprPhtoAtfion = sTrprPhotoAtfino;
            }
            
            /* 2023-01-25 YOO.CHI.HOON 대상자 등록시 사례진행정보가 예로 나오는데, 디딤/드림은 디폴트로 아니오가 디폴트 세팅*/    
            var sCaseTrprAplyYn = app.lookup("dmDetail").getValue("CASE_TRPR_APLY_YN");
            var sCaseTrprNoapCsSeCd = app.lookup("dmDetail").getValue("CASE_TRPR_NOAP_CS_SE_CD");
            isCaseMngSeCdYn(sCaseTrprAplyYn);
            
            if(sCaseTrprNoapCsSeCd != null || sCaseTrprNoapCsSeCd != '' || sCaseTrprNoapCsSeCd != 'null'){
                isCaseTrprNoapCsSeCdEtc(sCaseTrprNoapCsSeCd);
            }
            
            var boIndvIdntfcNo = app.lookup("dmDetail").getBoolean("INDV_IDNTFC_NO");
            if(boIndvIdntfcNo){
                setPersonalBtn(boIndvIdntfcNo);
            }                      
            
            // 가족정보
            util.Submit.send(app, "subFamInfo", function(pbSuccess) {
                fn_selectTab();
            });
            // 학력상태
            util.Submit.send(app, "subAcbgStts", function(pbSuccess) {
                fn_selectTab();
            });
            // 중단상태
            util.Submit.send(app, "subSchulwDscntc", function(pbSuccess) {
                fn_selectTab();
            });
            // 취업정보
            util.Submit.send(app, "subEmpymnInfo", function(pbSuccess) {
                fn_selectTab();
            });
            // 자격정보
            util.Submit.send(app, "subQlfcInfo", function(pbSuccess) {
                fn_selectTab();
            });
            
            if (untTaskwk == "U05") {
                /* 2022-11-15 청소년자립지원관 고유 추가요청(이명상이사님)*/
                util.Submit.send(app, "subIntrvwSrng", function(pbSuccess) {
                    fn_selectTab();
                });
            }
            
            /* 개인정보동의*/
            var vcRdbYn = app.lookup("rdb_PRVC_PVSN_AGRE_YN");
            prvcPvsnAgreYnChk(vcRdbYn.value);        
            
            // 사례대상미선정, 사례대상선정 일경우 사례대상자신청여부 선택 불가 ( 2022-09-06 ) 대상자 정보는 수정가능
//            var voDmDetail = app.lookup("dmDetail");
//            var vcCaseMngSeCd = voDmDetail.getValue("CASE_MNG_SE_CD");
//            if (vcCaseMngSeCd == "03" || vcCaseMngSeCd == "04") {
//                //            util.Control.setVisible(app, false, "rdb_CASE_TRPR_APLY_YN");   // 선택불가
//                util.Control.setReadOnly(app, true, "rdb_CASE_TRPR_APLY_YN");
//            }
            
            // 주민번호 ReadOnly
            var sRrno = app.lookup("dmDetail").getValue("RRNO");
            if (!ValueUtil.isNull(sRrno)) {
                app.lookup("mse_RRNO").readOnly = true;
                app.lookup("cmnbirthday1").readOnly = true;
                app.lookup("rdb_SXDC_SE_CD").readOnly = true;
                
                /* 2023-06-02 주민등록번호가 있는경우 주민번호/생년월일/성별 수정불가, 이름만 수정가능*/
//                app.lookup("ipb_TRPR_NM").readOnly = true;                
            }        
            
            var grdFormLot = app.lookup("grpCaseInfo2").getLayout();
            
            // 사례대상미선정, 사례대상선정 일경우 사례대상자신청여부 선택 불가 ( 2022-09-06 ) 대상자 정보는 수정가능
            var voDmDetail = app.lookup("dmDetail");
            var vcCaseMngSeCd = voDmDetail.getValue("CASE_MNG_SE_CD");
            sCaseMng = vcCaseMngSeCd;
            if (vcCaseMngSeCd == "03" || vcCaseMngSeCd == "04") {
                util.Control.setEnable(app, false, "rdb_CASE_TRPR_APLY_YN");
            }
            
            // 2022-10-12 YOO.CHI.HOON 강화영매니저님 요청 (사례대상자로 선정이 됬을때 선정 일자에 대한 추가 항목을 요청)
            if (vcCaseMngSeCd == "04") {
                grdFormLot.setRowVisible(1, true);
            }
            
            //20221211_강화영매니저요청:사례대상자미신청 사유가 기타인 경우 기타 내용 visible true처리
            if (app.lookup("dmDetail").getValue("CASE_TRPR_NOAP_CS_SE_CD") == "99") { // 사례대상자미신청사유 구분 기타
                var vcGrpFomLot = app.lookup("grpCaseInfo2").getLayout();
                vcGrpFomLot.setRowVisible(2, true);
            }
            
            var sCaseTrprTypeSeCd = app.lookup("dmDetail").getValue("CASE_TRPR_TYPE_SE_CD");
            sCaseTrprType = sCaseTrprTypeSeCd;
            
            // 기타오픈
            formRowvibleTrue_fn();        
            grpRcptRqstCoursVisible(app.lookup("dmDetail").getValue("RCPT_RQST_COURS_SE_CD"));      
            
            /* 2023.02.13 여가부 가족특성구분 복수선택으로 변경요청*/
            var sFamCharSeCdNm = app.lookup("dmDetail").getValue("FAM_CHAR_SE_CD_NM");
            if(sFamCharSeCdNm != '' || sFamCharSeCdNm != null){
                selectChBoxGrpEtc();
            }
            
            
            if (psStatus == "save" || psStatus == "update") {
//                util.Msg.notify(app, "INF-M005"); /* 갱신된데이터가 저장되었습니다.*/
                util.Msg.alert(app, "입력하신 대상자가 저장 되었습니다", null, function(){
                    
                /* 개인식별번호 팝업 오픈*/
                idntfcTrprPopUpOpen(psStatus);                         
                    
                }, "발굴대상자 정보");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                
                /* 개인식별번호 팝업 오픈*/
                idntfcTrprPopUpOpen(psStatus);                 
            }
        }
        
        // 저장 및 재조회 완료 후 조회상태 변경
        //fn_setDtlCrud("READ");                     
        
    });
}

/**
 *  가족특성구분코드 
 * @param {any} psSeltVal
 */
function selectChBoxGrpEtc(psSeltVal){
    
    /* 2023-02-15 YOO.CHI.HOON 가족특성구분코드->코드선택에서 복수선택으로 변경요청(여가부 코드수정의견)*/ 
//    if(ValueUtil.isNull(psSeltVal)) return;
    
    var chBoxEnableYn = '';
    var chBoxGb     = app.lookup("cbg_FAM_CHAR_SE_CD_NM");
    var chBoxgVals  = chBoxGb.values;
    
        if(chBoxgVals.indexOf('99') >= 0){
            chBoxGb.putValue('');
            chBoxEnableYn = 'value == "99"';           
            chBoxGb.enabledItemExp = chBoxEnableYn;
            
            app.lookup("grp12").getLayout().setColumnVisible(1, true);
            
            if(msCrudType == "CREATE" || msCrudType == "UPDATE"){
                app.lookup("ipb2").focus();
            }            
            
            chBoxGb.putValue('99');
        }else if(chBoxgVals.indexOf('99') == -1){
            
            chBoxEnableYn = 'value != "99" || value == "99"';           
            chBoxGb.enabledItemExp = chBoxEnableYn;
            
            app.lookup("ipb2").value = "";
            app.lookup("grp12").getLayout().setColumnVisible(1, false);
        }
    chBoxGb.redraw();
}

/**
 * 개인식별등록 팝업을 오픈(개인식별번호)
 * @param {any} psVal {read, save, update}
 */
function idntfcTrprPopUpOpen(psVal){
    
    /* 개인식별 정보*/
    var vsIndvIdntfcNo   = app.lookup("dmDetail").getValue("INDV_IDNTFC_NO");   
    var vsRrno           = app.lookup("dmDetail").getValue("RRNO");   
    
    var btnIndvIdntfcReg2 = app.lookup("btnIndvIdntfcReg2");    /* 개인식별버튼*/
    
    /* 주민번호 있는경우 개인식별팝업 X*/
    if(vsRrno != '' && vsRrno != 'null' && vsRrno != null){
//        console.log("1");
        btnIndvIdntfcReg2.visible = false;        
        return;
    }
    /* 개인식별번호 있는경우*/
    if(vsIndvIdntfcNo != '' && vsIndvIdntfcNo != null){
//        console.log("2");
        btnIndvIdntfcReg2.visible = false;        
        return;
    }
    var vsTrprNm      = app.lookup("dmDetail").getValue("TRPR_NM").toString();   
    var vsTrprBrthYmd = app.lookup("dmDetail").getValue("TRPR_BRTH_YMD").toString();   
    var vsSxdcSeCd    = app.lookup("dmDetail").getValue("SXDC_SE_CD").toString();   
    
    if(vsTrprNm.indexOf('미확인') >= 0 ||  vsTrprBrthYmd.indexOf('19000101') >= 0 || vsSxdcSeCd.indexOf('X') >= 0){
//        console.log("3");
        btnIndvIdntfcReg2.visible = false;        
        return;
    }
    
    /* 개인식별번호 없음*/
//    console.log(vsIndvIdntfcNo);
    if(vsIndvIdntfcNo == '' || vsIndvIdntfcNo == null){
//        console.log("4");
        btnIndvIdntfcReg2.visible = true;        
    }
    
    if(psVal == 'save' || psVal == 'update'){
        
        /* 2023-01-12 YOO.CHI.HOON 여가부 요청사항 대상자등록 후 (개인식별팝업 오픈)*/
        var voInitValue = {};
        /* 상세dataMap*/
        var dtlDataMap = app.lookup("dmDetail");
        /* 중복dataMap*/
        var chkCnt     = dtlDataMap.getValue("CHK_CNT");
        var cnt = ValueUtil.fixNumber(chkCnt);
        
        if(cnt > 0){
            if (ValueUtil.isNull(vsIndvIdntfcNo)) {
                voInitValue = {
                    "TRPR_NM"      : vsTrprNm,          // 대상자명
                    "TRPR_BRTH_YMD": vsTrprBrthYmd,     // 대상자생년월일
                    "SXDC_SE_CD"   : vsSxdcSeCd         // 성별
                };
            }
            util.Msg.alert(app, "대상자명,생년월일,성별이 같은 대상자가 존재합니다.", null, function(e){
                
                var appid = "app/itgcm/bizcmmns/popup/idntfcTrprPop";
                var headerTitle = "개인식별등록";
                var width = 1260; //1560
                var height = 700;
                
                util.Dialog.open(app, appid, headerTitle, width, height, function(e){
            
                var dialog = e.control;
                var voReturnVal = dialog.returnValue;        
            
                if (!ValueUtil.isNull(voReturnVal)) {
                    
                    doDetail();
                        }        
                }, voInitValue, null, null);
                
            }, "개인식별");
        }
    }
}



/**
 * 상세 데이터 저장
 */
function doSave() {
    
    // 프리폼 내 컬럼 유효성 체크
    if (!util.validate(app, "grpTrprInfo")) return false; // 개인정보
    //    if (!util.validate(app, "grpPrtcrSub")) return false; // 보호자정보
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            
//            util.Msg.alert(app, "INF-M000", "입력하신 대상자가 저장 되었습니다.");
            
            // 저장 후 재조회를 위한 대상자정보번호(TR)를 반환받는다.
            vsTrprInfoNo = app.lookup("subSave").getMetadata("TRPR_INFO_NO");
            // 재조회용 dmDtlParam에 정보 저장
            //util.DataMap.setValue(app, "dmSeqrch", "TRPR_INFO_NO", vsTrprInfoNo);
            app.lookup("dmSearch").setValue("TRPR_INFO_NO", vsTrprInfoNo);
            
            var sType = '';
            if( msCrudType == 'CREATE'){
                sType = 'save';
            }else if( msCrudType == 'UPDATE'){
                sType = 'update';
            }            
            
            // 재조회
            doDetail(sType);
            
        } else {
            util.Msg.alert(app, "INF-M000", "발굴대상자 정보가 저장 되지 않았습니다.", null, "발굴대상자 저장");
        }
    });
}

/**
 * 상세 데이터 삭제
 */
function doDelete() {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subDeleteTrpr", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Msg.alert(app, "요청하신 대삭자가 삭제 되었습니다", "대상자정보 삭제");
            if(app.getRootAppInstance().hasAppMethod("getMenuPath")){
                    var voMenuInfo = util.Auth.getMenuInfo(app);
                    var vsCallPage = voMenuInfo.get("URL_ADDR");
                    vsCallPage = vsCallPage.replace(".clx", "");
                    var mdiCn = app.getRootAppInstance().lookup("mdiCn");
                    var vcFindItem = mdiCn.findItemWithAppID(vsCallPage);
                    mdiCn.close(vcFindItem);
            }               
        } 
    });
}


/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function fn_setDtlCrud(psType) {
    
//    fn_callCommCd(); // 공통코드 조회

    console.log(psType);
    

    if (psType == "READ" || psType == "READ_ONLY") {
        
        msCrudType = "READ";
        
        util.Control.setReadOnly(app, true, ["grpData"]);
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]); // 저장, 취소
        util.Control.setVisible(app, true, ["btnUpdate", "btnClose"]); // 수정, 닫기
        util.Control.setVisible(app, true, ["btnOneScreen"]); // 원스크린        
        util.Control.setReadOnly(app, true, ["cmnAddrSearch"]);
        
        util.Control.setVisible(app, false, ["cbx_INDV_IDNTFC_INFO_UNIPT_CS_CN"]); // 연락처정보 미입력사유 체크버튼
        var vcGrp5DataFormLot = app.lookup("grpIndvIdntfcInfo").getLayout();
        vcGrp5DataFormLot.setColumnVisible(0, false);
        
        // 2022-10-18 상태추가 읽기전용 추가    
        if (psType == "READ_ONLY") {
            msCrudType = "READ_ONLY";
            
            util.Control.setVisible(app, false, ["btnSave", "btnUpdate", "btnRestore","btnDelete"]); // 저장, 수정, 취소, 삭제
            util.Control.setVisible(app, true, ["btnClose"]); // 닫기
            util.Control.setVisible(app, true, ["btnOneScreen"]); // 원스크린            
            
            util.Control.setVisible(app, false, ["btnIndvIdntfcReg2"]); // 개인식별
            util.Control.setVisible(app, false, ["cbx_INDV_IDNTFC_INFO_UNIPT_CS_CN"]); // 연락처정보 미입력사유 체크버튼
            var vcGrp5DataFormLot = app.lookup("grpIndvIdntfcInfo").getLayout();
            vcGrp5DataFormLot.setColumnVisible(0, false);
        }
        
        /* 2023-06-29 윤희성M 요청(연계대상자&사례미선정) 수정버튼 visible false*/
        if(sCaseMng == "01"&& sCaseTrprType == "02"){
            util.Control.setVisible(app, false, ["btnUpdate"]); // 수정
        }             
        
        app.lookup("dmDetail").setValue("TYPE", "i"); // 상태코드 등록                
    } else {
        
        if (psType == "CREATE") {
            
            msCrudType = "CREATE";
            
            // 단위업무구분 코드
            app.lookup("dmDetail").setValue("UNT_TASKWK_SE_CD", untTaskwk);
            
            app.lookup("grpPRTCR_ZIP").getLayout().setColumnVisible(0, true);
                        
            util.Control.setVisible(app, true, ["btnSave", "btnClose"]); // 저장, 목록, 닫기
            util.Control.setVisible(app, false, ["btnUpdate", "btnRestore", "btnOneScreen"]); // 수정, 취소, 원스크린
        } else if (psType == "UPDATE") {
            
            msCrudType = "UPDATE";
            
            util.Control.setVisible(app, true, ["btnSave", "btnRestore"]); // 저장, 취소
            util.Control.setVisible(app, true, ["btnOneScreen"]); // 원스크린            
            util.Control.setVisible(app, false, ["btnUpdate", "btnClose"]); // 수정, 닫기
            
            
            util.Control.setReadOnly(app, false, ["cmnAddrSearch"]);
            
            util.Control.setVisible(app, true, ["cbx_INDV_IDNTFC_INFO_UNIPT_CS_CN"]); // 연락처정보 미입력사유 체크버튼 
            var vcGrp5DataFormLot = app.lookup("grpIndvIdntfcInfo").getLayout();
            vcGrp5DataFormLot.setColumnVisible(0, true);
            
            if (app.lookup("ipb_INDV_IDNTFC_INFO_UNIPT_CS_CN").value != null) {
                app.lookup("cbx_INDV_IDNTFC_INFO_UNIPT_CS_CN").checked = true;
                
                arrCttpcInfoCotrolId.forEach(function(controlId, idx) {
                    util.Control.setEnable(app, false, controlId);
                });
                
                arrCttpcInfoBindMapId.forEach(function(each) {
                    app.lookup("dmDetail").setValue(each, "");
                });
                
                util.Control.setReadOnly(app, false, "ipb_INDV_IDNTFC_INFO_UNIPT_CS_CN");
                
                // 연락처 정보 입력여부 체크
                app.lookup("dmDetail").setValue("CTTPC_CHK", "N");
                
            } else if (app.lookup("ipb_INDV_IDNTFC_INFO_UNIPT_CS_CN").value == null || app.lookup("ipb_INDV_IDNTFC_INFO_UNIPT_CS_CN").value == "") {
                app.lookup("cbx_INDV_IDNTFC_INFO_UNIPT_CS_CN").checked = false;
            }
            
            app.lookup("dmDetail").setValue("TYPE", "u"); // 상태코드 등록                        
        }
        util.Control.setReadOnly(app, false, ["grpData"]);
        util.Control.redraw(app, "grpCaseInfo2");
    }
    
    /* 개인정보동의여부*/
    var vcRdbYn = app.lookup("rdb_PRVC_PVSN_AGRE_YN");
    var vcRdb = app.lookup("rdb_PRVC_PVSN_AGR_ASETT_SE_CD");
    var vcDti = app.lookup("dti_PRVC_AGRE_YMD");
    if ("Y" == vcRdbYn.value) {
        vcRdb.enabled = true;
        vcDti.enabled = true;
    } else {
        vcRdb.enabled = false;
        vcDti.enabled = false;
    }
    
//    console.log(msCrudType);    
    util.Control.redraw(app, "grpData");
}

/**
 * 공통코드 조회
 */
function fn_callCommCd() {
    
    /*공통 서비스 호출 (공통코드)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            //            // 2022-12-02 
            //            /*
            //             * 1. 대상자명입력 옆에 "미확인"버튼 추가
            //            ==> 해당 버튼은 입력상태일때만 표시
            //            ==> 단위업무구분코드중 주민번호필수가 아닌 단위업무만 표시
            //             */
            
            /* 등록화면*/
            if (msCrudType == "CREATE") {
                
                if ("N" == rrnoCheckYn().toUpperCase()) {
                    //                console.log(rrnoCheckYn().toUpperCase());
                    var vcGrdFomLot = app.lookup("grpTRPR_NM").getLayout();
                    vcGrdFomLot.setColumnVisible(1, true);
                    /* 새로고침*/
                    app.lookup("grpTRPR_NM").redraw();
                }
            }
            
            // 등록시점에서만 버튼보여지도록 
            // 수정
            //          if(msCrudType == "UPDATE"){
            //              
            //              var vcTrprNm = app.lookup("ipb_TRPR_NM");
            //              var voDataMap   = app.lookup("dmDetail");
            //              var vcGrdFomLot = app.lookup("grpTRPR_NM").getLayout();
            //              var vcGrdTrpr   = app.lookup("grpTRPR_BRTH_YMD");
            //              var vcBrthYmd   = app.lookup("dti_TRPR_BRTH_YMD");
            //              var vcRdbSxdc   = app.lookup("rdb_SXDC_SE_CD");
            //              var vcIpbTrprNm = app.lookup("ipb_TRPR_NM");
            //              var vcBtn       = app.lookup("btnUncnfr");
            //    
            //                if ("미확인" == vcTrprNm.value && "19000101" == vcBrthYmd.value  && "X" == vcRdbSxdc.value) {
            //                    
            //                    vcBtn.value = "미확인취소";
            //                    
            //                    /* vible 처리*/
            //                    vcGrdFomLot.setColumnVisible(1, true);
            //                    vcIpbTrprNm.visible = false;
            //                    vcRdbSxdc.visible = false;
            //                    vcGrdTrpr.visible = false;
            //                    vcGrdTrpr.visible = false;
            //                    /* 미확인버튼 너비조절*/
            //                    vcGrdFomLot.setColumns(["1fr", "79px"]);
            //                }
            //            }
            
            /* 공통코드 미지원 필터(삭제, 미지원)*/
            /* 2022-12-19 공통코드 필터 / 공통코드 삭제 or 미지원 저장 불가*/
            var vcCmbList = AppUtil.getComponentList(app, "grpData", "combobox");
            var vcRdoList = AppUtil.getComponentList(app, "grpData", "radiobutton");
            var filterExp = "label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0";
            
            for (var idx = 0; idx < vcCmbList.length; idx++) {
                
                var vcCmbId = vcCmbList[idx].id;
                var vcCmbCtrol = app.lookup(vcCmbId);
                
                var cmbFbl = vcCmbCtrol.fieldLabel;
                var cmbText = vcCmbCtrol.text;
                
                /* 코드필터*/
                if (vcCmbId != "" && vcCmbId != null) {
                    vcCmbCtrol.filterExp = filterExp;
                }
            }
            for (var idx = 0; idx < vcRdoList.length; idx++) {
                
                var vcRdoId = vcRdoList[idx].id;
                var vcRdoCtrol = app.lookup(vcRdoId);
                
                var rdoFbl = vcRdoCtrol.fieldLabel;
                var rdoText = vcRdoCtrol.text;
                
                /* 코드필터*/
                if (vcRdoId != "" && vcRdoId != null) {
                    vcRdoCtrol.filterExp = filterExp;
                }
            }
            
            /* 새로고침*/
            app.lookup("grpTRPR_NM").redraw();
            
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 개인식별항목체크
 * - 1.전화번호, 2.휴대전화번호, 3.이메일주소, 4.SNS유형/아이디 4개 항목중 하나는 반드시 입력해야 함 하며  만약 입력 가능한 항목이 없는 경우에는 사유를 반드시 입력 
 * 입력받은 컨트롤 아이디가 null 값이면 Alert 안내
 * @param {String} controlId
 */
function indvIdntfcPrvsonChk(controlId) {
    
    // 2022-07-19 YOO.CHI.HOON 화면리뷰 후 공통기능 추가/변경
    // 1.전화번호, 2.휴대전화번호, 3.이메일주소, 4.SNS유형/아이디
    //var indvIdntfcPrvsonId = ["mse_TRPR_TELNO", "mse_MBL_TELNO", "ipb_EML_ADDR", "cmb_SNS_SE_CD", "ipb_MSNGR_ID"];
    var dmDetail = app.lookup("dmDetail");
    var cbxIndvIdntfcInfoUniptCsCn = app.lookup("cbx_INDV_IDNTFC_INFO_UNIPT_CS_CN");
    
    // dataMap.getValue() 가져오면 null로 인식하여 control값 가져옴
    var vsTrprTelno = util.Control.getValue(app, "cmnTelNo");
    var vsMblTelno = util.Control.getValue(app, "cmnMblTelNo");
    var vsEmailId = util.Control.getValue(app, "cmnEmailAddr");
    var vsSnsSeCd = app.lookup("cmnSnsInfo").snsSeCd;
    var vsMsngrId = app.lookup("cmnSnsInfo").snsId;
    var vsIndvIdntfcInfoUniptCsCn = util.Control.getValue(app, "ipb_INDV_IDNTFC_INFO_UNIPT_CS_CN");
    
    //    var psMsgId = "연락처 정보를 1가지 이상 입력 바랍니다.\n연락처정보가 확인이 어려울 경우 미확인 체크 후 사유 입력을 해주시기 바랍니다.";               
    var psMsgId01 = "연락처 정보가 확인되지 않는경우 \n연락처정보 미입력사유 체크 후 사유를 입력 바랍니다.";
    var psMsgId02 = "연락처 정보 미입력 사유를 입력 바랍니다.";
    var psTitle = "연락처 정보"; // alertTitle
    var psaArgs = null;
    var boChk = true;
    
    // 1. 연락처 정보 미입력
    if (ValueUtil.isNull(vsTrprTelno) && ValueUtil.isNull(vsMblTelno) && ValueUtil.isNull(vsEmailId) && ValueUtil.isNull(vsSnsSeCd)) {
        
        //1-1. 체크박스를 선택하지 않았을 경우
        if (!cbxIndvIdntfcInfoUniptCsCn.checked) {
            util.Msg.alert(app, psMsgId01, psaArgs, function() {
                util.Control.setFocus(app, "cbx_INDV_IDNTFC_INFO_UNIPT_CS_CN");
            }, psTitle);
            boChk = false;
            //1-2. 체크박스를 선택했으나 사유를 입력하지 않았을 경우
        } else if (cbxIndvIdntfcInfoUniptCsCn.checked && vsIndvIdntfcInfoUniptCsCn == "") {
            util.Msg.alert(app, psMsgId02, psaArgs, function() {
                util.Control.setFocus(app, "ipb_INDV_IDNTFC_INFO_UNIPT_CS_CN");
            }, psTitle);
            boChk = false;
            //1-3. 체크박스 선택 후 사유 입력 한경우 return true
        } else if (cbxIndvIdntfcInfoUniptCsCn.checked && vsIndvIdntfcInfoUniptCsCn != "") {}
        // 2. 연락처 정보를 하나라도 입력 한 경우
    } else {
        util.Control.reset(app, "ipb_INDV_IDNTFC_INFO_UNIPT_CS_CN");
        util.Control.setValue(app, "cbx_INDV_IDNTFC_INFO_UNIPT_CS_CN", "N");
    }
    return boChk;
}

/**
 * 주민번호입력시 유효성 체크 및 입력 후 개인식별일자 필수 입력
 */
function rrnoValidationChk() {
    
    // 2022-07-21 YOO.CHI.HOON
    var vsRrnoVal = app.lookup("mse_RRNO").value;
    // 주민번호 값 없는경우 개인식별일자Value null 셋팅    
    if (ValueUtil.isNull(vsRrnoVal)) {
        util.Control.reset(app, "dti_INDV_IDNTFC_CRTR_YMD");
        util.Control.redraw(app, "dti_INDV_IDNTFC_CRTR_YMD");
    }
    
    var vsRrnoTxt = app.lookup("mse_RRNO").displayText;
    var vsIndvIdntfcCrtrYmdVal = app.lookup("dti_INDV_IDNTFC_CRTR_YMD").value;
    
    var psMsgId01 = "주민번호 형식에 맞춰 입력 바랍니다";
    var psMsgId02 = "주민번호 등록시 개인식별일자를 필수 입력 바랍니다";
    var psTitle01 = "주민등록번호";
    var psTitle02 = "개인식별일자";
    var psaArgs = null;
    
    // vsRrnoTxt.trim() != "" 공백으로 체크하면 blur 작동시 입력 후 지우면 계속 false return
    if (vsRrnoTxt != null && vsRrnoVal != "" && vsRrnoVal != null) {
        
        //        var boRrno = util.Validator.checkRRNO(vsRrnoVal);
        var boRrno = util.Validator.isSSN(vsRrnoVal);
        
        // 주민번호 유효성 flase 일때
        if (!boRrno) {
            util.Msg.alert(app, psMsgId01, psaArgs, function() {
                
                util.Control.setFocus(app, "mse_RRNO");
                return false;
            }, psTitle01);
        } else {
            
            if (!ValueUtil.isNull(vsIndvIdntfcCrtrYmdVal)) {
                return true;
                
            } else {
                util.Msg.alert(app, psMsgId02, psaArgs, function() {
                    util.Control.setFocus(app, "dti_INDV_IDNTFC_CRTR_YMD");
                    return false;
                }, psTitle02);
            }
        }
    } else {
        return true;
    }
}

/**
 * 주민등록번호 자리수를 확인
 */
function rrnoCheck() {
    
    // 2022-07-20 YOO.CHI.HOON - 화면리뷰 후 보완사항 추가
    var vsRrnoVal = util.Control.getValue(app, "mse_RRNO");
    var vnRrnoLen = ValueUtil.getLength(vsRrnoVal);
    var vsIndvIdntfcCrtrYmdVal = util.Control.getValue(app, "dti_INDV_IDNTFC_CRTR_YMD");
    var vnIndvIdntfcCrtrYmdLen = ValueUtil.getLength(vsIndvIdntfcCrtrYmdVal);
    
    // 추후 정규식 적용해야함
    
    // 주민번호는 총 13자리 , 1900년대, 2000년대, 7번째자리 유형 (1, 2, 3, 4)
    // 1. 13자리 이하일경우 주민번호 format 유형 안내 후 focus
    // 2. 13자리 7번째자리가 1,2,3,4가 아닐경우
    // 3. 1번2번 조건 만족 할 경우
    
    var psMsgId01 = "개인정보 주민등록번호 등록시 개인식별일자를 필수 입력 바랍니다.";
    var psMsgId02 = "주민등록번호 자릿수를 확인 후 다시 입력 바랍니다.";
    var psTitle01 = "개인식별일자";
    var psTitle02 = "주민등록번호";
    var psaArgs = null;
    
    // 1. 주민번호 13자리, 개인식별일자 미입력
    // 2. 주민번호 13자리 이하
    // 3. 주민번호 13자리 이하, 개인식별일자 입력
    // 4. 주민번호 13자리, 개인식별일자 8자리
    
    if (vnRrnoLen == 13 && vnIndvIdntfcCrtrYmdLen <= 0) {
        alert("주민번호등록시 개인식별일자를 필수 입력 바랍니다.");
        return false;
    } else if (vnRrnoLen < 13 || vnRrnoLen > 1) {
        alert("주민번호 자리수를 확인 후 다시 입력 바랍니다.");
        util.Control.setFocus(app, "mse_RRNO");
        return false;
    } else if (vnRrnoLen <= 0 && vnIndvIdntfcCrtrYmdLen == 8) {
        alert("주민번호를 입력 후 개인식별 등록을 하실경우만 개인식별일자를 입력 바랍니다.");
        util.Control.reset(app, "dti_INDV_IDNTFC_CRTR_YMD");
        util.Control.setFocus(app, "mse_RRNO");
        return false;
    } else if (vnRrnoLen == 13 && vnIndvIdntfcCrtrYmdLen == 8) {
        return true;
    }
}

/** 주민등록번호 입력한 경우 주민등록번호의 성별과 성별 라디오버튼 동일 확인
    1 : 1900~1999년도 태어남 남자, 내국인
    2 : 1900~1999년도 태어남 여자, 내국인
    3 : 2000년대출생자 남자, 내국인
    4 : 2000년대출생자 여자, 내국인
    5 : 1900~1999년도 태어남 남자, 외국인
    6 : 1900~1999년도 태어남 여자, 외국인
    7 : 2000년대출생자 남자, 외국인
    8 : 2000년대출생자 여자, 외국인
     
    주민번호에서 성별을 확인하여 성별코드 return (공통코드[남자 : M , 여자 : F])
 * @param {String} rrnoVal
 */
function rrnoSxdcChk(rrnoVal) {
    
    // 2022-10-11 YOO.CHI.HOON 단위테스트 결함사항 추가 ( 주민등록번호를 입력한 경우 주민등록번호로 대상자 성별 상이 체크 알림 )
    // 주민등록번호 13자리    
    if (ValueUtil.isNull(rrnoVal)) return false;
    var vcSxdcCd = "";
    
    // 주민번호 7번째 자리 
    var iSxdcNum = Number(rrnoVal.charAt(6));
    switch (iSxdcNum) {
        case 1:
        case 3:
        case 5:
        case 7:
            vcSxdcCd = "M";
            break;
        case 2:
        case 4:
        case 6:
        case 8:
            vcSxdcCd = "F";
            break;
    }
    return vcSxdcCd;
}

/** 주민번호에서 생년월일을 확인하여 생년월일 8자리 return
 * @param {String} rrnoVal
 */
function rrnoBrdtChk(rrnoVal) {
    // 2022-10-11 YOO.CHI.HOON 성별체크하면서 추가 체크확인
    if (ValueUtil.isNull(rrnoVal)) return false;
    var trprBrdt = "";
    var year = 0;
    
    var sRrnoBrdtNum = rrnoVal.substring(0, 6); // 생년월일 6자리
    var iSxdcNum = Number(rrnoVal.charAt(6)); // 성별구분
    
    switch (iSxdcNum) {
        // 1900년 ~ 1999년
        case 1:
        case 2:
        case 5:
        case 6:
            year = 19;
            break;
            // 2000년대    
        case 3:
        case 4:
        case 7:
        case 8:
            year = 20;
            break;
    }
    trprBrdt = year + sRrnoBrdtNum;
    
    return trprBrdt;
}

/**
 * 단위업무별 주민등록번호 필수입력 필수여부 체크
 */
function rrnoCheckYn() {
    
    // 2022-08-29 YOO.CHI.HOON - 박이사님 전달사항
    var rrnoChkYn = "";
    var dsUntTaskwkSeCd = app.lookup("dsUntTaskwkSeCd");
    var dsUntTaskwkSeCdLen = dsUntTaskwkSeCd.getRowDataRanged().length;
    
    for (var idx = 0; idx < dsUntTaskwkSeCdLen; idx++) {
        
        var unitCode = dsUntTaskwkSeCd.getValue(idx, "CMMNS_CD_VALUE");
        if (unitCode == untTaskwk) {
            //            console.log("unitCode=[" + unitCode + "]");
            //            console.log("untTaskwk=[" + untTaskwk + "]");
            rrnoChkYn = dsUntTaskwkSeCd.getValue(idx, "ADDTNG_MNG_VALUE2"); // 저장시 주민번호 필수여부 체크
            unitCodeNm = dsUntTaskwkSeCd.getValue(idx, "CMMNS_CD_VALUE_NM");
        }
    }
    //    console.log(rrnoChkYn);
    //    console.log(unitCodeNm);
    return rrnoChkYn;
}

/**
 * 현재 선택한 그리드 로우의 컬럼값을 변경
 * @param {String} gridId       그리드 아이디
 * @param {any} columnName      변경할 컬럼명
 * @param {any} value           변경할 값
 */
function gridRowColumnValChange(gridId, columnName, value) {
    
    // 2022-09-06 YOO.CHI.HOON 
    var gridId = gridId;
    var grdDataSetId = app.lookup(gridId).dataSet.id;
    
    var selectRowIndex = util.Grid.getIndex(app, gridId);
    var voDataSet = app.lookup(grdDataSetId);
    
    voDataSet.setValue(selectRowIndex, columnName, value);
}

/**
 * 사례공통정보 로우데이터가 있는경우 서브미션 후 해당 탭 선택 로드
 * 여러탭에 로우가 있는경우 탭컨텐츠 아이디순서중 가장 첫번째 인덱스번호 탭으로 탭선택 로드
 */
function fn_selectTab() {
    
    // 2002-09-22 YOO.CHI.HOON 데이터가 있는 그리드를 로드시 오픈시키면 가독성면에서 좋을것 같아 추가?
    var tabGridRowCnt1 = app.lookup("dsFamInfo").getRowCount();
    var tabGridRowCnt2 = app.lookup("dsAcbgStts").getRowCount();
    var tabGridRowCnt3 = app.lookup("dsSchulwDscntc").getRowCount();
    var tabGridRowCnt4 = app.lookup("dsEmpymnInfo").getRowCount();
    var tabGridRowCnt5 = app.lookup("dsQlfcInfo").getRowCount();
    var tabGridRowCnt6 = app.lookup("dsPrvcChgHstr").getRowCount();
    var tabGridRowCnt7 = app.lookup("dsIntrvwSrng").getRowCount();
    
    var vcTabContests = app.lookup("tabContents");
    
    //        vcTabContests.style.css("font-weight", "bold")
    //        console.log(vcTabContests.style.css("font-weight"));
    //        console.log(vcTabContests.getTabItems());
    
    if (tabGridRowCnt1 > 0) {
        util.Tab.setSelectedTabItemById(app, "tabContents", 1);
        return false;
    } else if (tabGridRowCnt2 > 0) {
        util.Tab.setSelectedTabItemById(app, "tabContents", 2);
        return false;
    } else if (tabGridRowCnt3 > 0) {
        util.Tab.setSelectedTabItemById(app, "tabContents", 3);
        return false;
    } else if (tabGridRowCnt4 > 0) {
        util.Tab.setSelectedTabItemById(app, "tabContents", 4);
        return false;
    } else if (tabGridRowCnt5 > 0) {
        util.Tab.setSelectedTabItemById(app, "tabContents", 5);
        return false;
    } else if (tabGridRowCnt6 > 0) {
        util.Tab.setSelectedTabItemById(app, "tabContents", 6);
        return false;
    } else if (untTaskwk == "U05" && tabGridRowCnt7 > 0) {
        util.Tab.setSelectedTabItemById(app, "tabContents", 7);
        return false;
    }
}

/**
 * 대상자 중복등록 체크
 * @param {String} dataSetId    데이터셋 아이디
 * @param {String} gridId       그리드 아이디
 * @param {any} columnName      중복체크 컬럼이름
 */
function fn_trprDpcn(dataSetId, gridId, columnName) {
    // 2022-09-26 YOO.CHI.HOON 사례공통정보 사례가족정보 UNIQUE 체크 (대상자 중복등록 X) 
    var voDataSet = app.lookup(dataSetId);
    var pnRowIndex = util.Grid.getIndex(app, gridId);
    var vcColVal = util.Grid.getCellValue(app, gridId, columnName, pnRowIndex);
    
    if (vcColVal == null && vcColVal == "" && vcColVal.length < 0 && pnRowIndex < 0) {
        var psTitle = "대상자정보";
        var psMsgId = "대상자가 선택되지 않았습니다.\n대상자를 조회하여 선택 하시기 바랍니다.";
        
        util.Msg.alert(app, psMsgId, null, function() {}, psTitle);
        return false;
    } else {
        var vcColVal2 = voDataSet.getColumnData(columnName);
        
        for (var i = 0; i < vcColVal2.length; i++) {
            var dupChkCnt = 0;
            for (var j = 0; j < vcColVal2.length; j++) {
                
                if (vcColVal2[i] == vcColVal2[j]) dupChkCnt++;
            }
            if (dupChkCnt > 1) {
                break;
            }
        }
        return dupChkCnt;
    }
}

/** 그리드 행삭제시 해당 행 삭제 알림 
 * @param {String} psGridId
 */
function deleteGridRowAlert(psGridId) {
    
    // 2022-10-17 YOO.CHI.HOON 단위테스트 결함사항 DELETE시 삭제알림 요청
    var grdIdx = util.Grid.getIndex(app, psGridId);
    var sFieldLabel = app.lookup(psGridId).fieldLabel.toString();
    
    var dataSetId = app.lookup(psGridId).dataSet.id;
    var rowData = app.lookup(dataSetId).getRowData(grdIdx);
    
    if (rowData != "" || rowData != null) {
        var psTitle = sFieldLabel;
        var psMsgId = sFieldLabel + "의 " + (Number(grdIdx) + 1) + " 번째 행 삭제를 선택하였습니다.";
        util.Msg.alert(app, psMsgId, null, function() {
            
        }, psTitle);
    }
}

/**
 * @param {String} today  YYYYMMDD 오늘일자 문자 입력
 * 만나이 구하기
 */
function ageChk_fn(today) {
    
    // 2022-10-27 YOO.CHI.HOON 만나이 구하기 (보호자생년월일 추가시 추가요청 , 생년월일 옆 만나이 기재 희망)
    if (ValueUtil.isNull(today)) return false;
    
    var getLen = ValueUtil.getLength(today);
    if (getLen != 8) return false;
    
    var chgNum = ValueUtil.fixNumber(today);
    var boNum = ValueUtil.isNumber(chgNum);
    if (boNum == false) return false;
    
    var iToday = ValueUtil.fixNumber(today); /* 입력한 오늘일자*/
    var year = today.substring(0, 4); /* 입력한 오늘일자*/
    var month = today.substring(4, 6); /* 입력한 오늘일자*/
    var day = today.substring(6, 8); /* 입력한 오늘일자*/
    
    // 연도정보 차이
    var iCurrentYear = ValueUtil.fixNumber(vsCurrentYear);
    var iBrthYmd = ValueUtil.fixNumber(year);
    var age = iCurrentYear - iBrthYmd;
    
    // 월정보 차이
    var iCurrentMonth = ValueUtil.fixNumber(vsCurrentMonth);
    var iMonth = ValueUtil.fixNumber(month);
    var m = iCurrentMonth - iMonth;
    
    // 일정보차이
    var iCurrentDay = ValueUtil.fixNumber(vsCurrentDay);
    var iDay = ValueUtil.fixNumber(day);
    
    // 생일지난경우  or 동월달인경우 
    if (m < 0 || (m === 0 && iCurrentDay < iDay)) {
        age--;
    }
    
    return age;
}

/** 일자범위 기간 차이체크
 * @param {String} startDate
 * @param {String} endDate
 */
function dataRangeChk_fn(startDate, endDate) {
    
    /* 2022-11-02 YOO.CHI.HOON 단위결함 서비스의뢰일자 시작종료일 범위체크로 추가*/
    if (ValueUtil.isNull(startDate) || ValueUtil.isNull(endDate)) return false;
    
    var getStartDateLen = ValueUtil.getLength(startDate);
    var getEndDateLen = ValueUtil.getLength(endDate);
    if (getStartDateLen != 8 || getEndDateLen != 8) return false;
    
    var iStartDate = ValueUtil.fixNumber(startDate);
    var iEndDate = ValueUtil.fixNumber(endDate);
    var boStartDateNum = ValueUtil.isNumber(iStartDate);
    var boEndDateNum = ValueUtil.isNumber(iEndDate);
    
    if (boStartDateNum == false || boEndDateNum == false) return false;
    
    var boReturnVal = true;
    
    var startDateYear = startDate.substring(0, 4);
    var startDateMonth = startDate.substring(4, 6);
    var startDateDay = startDate.substring(6, 8);
    
    var endDateYear = endDate.substring(0, 4);
    var endDateMonth = endDate.substring(4, 6);
    var endDateDay = endDate.substring(6, 8);
    
    // 연도
    var iStartDateYear = ValueUtil.fixNumber(startDateYear);
    var iEndDateYear = ValueUtil.fixNumber(endDateYear);
    var yearStartRange = iStartDateYear - iEndDateYear;
    var yearEndRange = iEndDateYear - iStartDateYear;
    // 월
    var iStartDateMonth = ValueUtil.fixNumber(startDateMonth);
    var iEndDateMonth = ValueUtil.fixNumber(endDateMonth);
    var monthStartRange = iStartDateMonth - iEndDateMonth;
    var monthEndRange = iEndDateMonth - iStartDateMonth;
    // 일
    var iStartDateDay = ValueUtil.fixNumber(startDateDay);
    var iEndDateDay = ValueUtil.fixNumber(endDateDay);
    var dayStartRange = iStartDateDay - iEndDateDay;
    var dayEndRange = iEndDateDay - iStartDateDay;
    
    var psTitle = "의뢰서비스시작기간";
    var psMsgId = "서비스시작연도~서비스종료연도 기간 확인 바랍니다.";
    /* 시작년도, 종료년도 확인*/
    if (yearStartRange > 0 || yearEndRange < 0) {
        util.Msg.alert(app, psMsgId, null, function() {}, psTitle);
        boReturnVal = false;
    }
    psTitle = "의뢰서비스시작기간";
    psMsgId = "서비스시작월~서비스종료월 입력월 확인 바랍니다.";
    
    if (monthStartRange > 0 || monthEndRange < 0) {
        util.Msg.alert(app, psMsgId, null, function() {}, psTitle);
        boReturnVal = false;
    }
    psTitle = "의뢰서비스시작기간";
    psMsgId = "서비스시작일~서비스종료일 입력일 확인 바랍니다.";
    
    if (dayStartRange > 0 || dayEndRange < 0) {
        util.Msg.alert(app, psMsgId, null, function() {}, psTitle);
        boReturnVal = false;
    }
    return boReturnVal;
}

/**
 * msCrudType = READ 기타 오픈
 */
function formRowvibleTrue_fn(){
    
    /* 가족구성형태, 주거형태, 가족특성, 보호자정보(대상자관계)*/
    var arr = [['grpFAM_SHAPE_SE_CD'   ,'cmb_FAM_SHAPE_SE_CD'   ,'ipb_FAM_SHAPE_ETC_CN']
              ,['grpRESIDE_SHAPE_SE_CD','cmb_RESIDE_SHAPE_SE_CD','ipb_RESIDE_SHAPE_ETC_CN']
              ,['grpTRPR_REL_SE_CD'    ,'cmb_TRPR_REL_SE_CD'    ,'ipb_TRPR_REL_SE_CD']
              ];    
    for(var idx = 0; idx < arr.length; idx++){
        var vcGrdFomLot = app.lookup(arr[idx][0]).getLayout();
        var vcCmbVal = app.lookup(arr[idx][1]).value;    
        
        if ("99" == vcCmbVal) {
            vcGrdFomLot.setColumnVisible(1, true);
        }    
    }    
}

function grpRcptRqstCoursVisible(psVal){
    
    var vcGrdFomLot = app.lookup("grpRCPT_RQST_COURS_SE_CD").getLayout();
    if("99" == psVal){
        vcGrdFomLot.setColumnVisible(1, true);
    }else{
        vcGrdFomLot.setColumnVisible(1, false);
    }
}

/** 콤보박스 기타(99) 기타row visible True 
 * @param {String} groupId  // rowVisible 그룹 아이디
 * @param {String} cmbId    // selectionChange 콤보박스 아이디
 * @param {String} ipuId    // 기타입력할 인풋박스 아이디
 */
function formRowVisible_fn(groupId, cmbId, ipuId) {
    
    /* 2022-11-24 YOO.CHI.HOON 대상자등록화면 검토 및 질의 여가부 (추가)*/
    var vcGrdFomLot = app.lookup(groupId).getLayout();
    var vcCmbVal = app.lookup(cmbId).value;
    
    /* 기타99 기타내용 입력*/
    if ("99" == vcCmbVal) {
        vcGrdFomLot.setColumnVisible(1, true);
        util.Control.setReadOnly(app, false, ipuId);
        util.Control.reset(app, ipuId);
        util.Control.setFocus(app, ipuId);
        
    } else {
        vcGrdFomLot.setColumnVisible(1, false);
        util.Control.reset(app, ipuId);
        util.Control.setReadOnly(app, true, ipuId);
    }
}

/** 현재일이후 선택 체크
 * @param {String} dateVal 입력날짜
 */
function isTodayChk(dateVal) {
    
    var inputDateVal = ValueUtil.fixNumber(dateVal);
    var today = vsToday;
    
    var isTodayVal = today - inputDateVal;
    
    return isTodayVal;
}

/** 개인정보 동의여부 만 14세미만 체크
 * @param {String} trprBirthDate
 */
function isChildChk(trprBirthDate) {
    
    // 2022-11-24 YOO.CHI.HOON 개인정보 수입˙이용 및 제공동의 변경(여가부 요청)    
    var today = vsToday /* Today : YYYYMMDD*/
    var yyyy = vsCurrentYear; /* Year  : YYYY*/
    var month = vsCurrentMonth < 9 ? "0" + (vsCurrentMonth) : vsCurrentMonth; /* Month : MM*/
    var day = vsCurrentDay < 10 ? "0" + (vsCurrentDay) : vsCurrentDay; /* Day   : DD*/
    
    var ischildVal = ValueUtil.fixNumber((yyyy + month + day)) - ValueUtil.fixNumber(trprBirthDate) - 140000;
    
    //    if (ischildVal > 0){
    //        alert("만 14세미만입니다.");
    //    }else{
    //        alert("만 14세이상입니다.");
    //    }
    
    return ischildVal;
}

/**
 * 개인정보동의여부 'Y' 인경우 14세미만 체크 
 * @param {any} dateString 생년월일 문자열 인수형식(0000-00-00)
 */
function isUnder14Chk(dateString){
    
    /* 2023-05-09 YOO.CHI.HOON 14세미만 체크 로직 변경 */
    if(ValueUtil.isNull(dateString)) return;
    if(dateString.length < 8 || dateString.length > 8) return;
    
    /*00000000*/
    if(dateString.indexOf('-') < 0){
        if(dateString.length == 8){
            
            var yy = dateString.substring(0, 4);
            var mo = dateString.substring(4, 6);
            var dd = dateString.substring(6, 8);
            
            dateString = yy + '-' + mo + '-' + dd;
            
        }
    }
    
    var today     = new Date();
    var birthDate = new Date(dateString);
    var age       = today.getFullYear() - birthDate.getFullYear();  /* 나이구하기 2023-2009*/
    var month     = today.getMonth() - birthDate.getMonth();        /* 현재달 - 생년월일달*/
    
    /* 현재달수가 생년월일달수보다 작은경우 , 동일달인경우는 현재일자가 생년월일 일자보다 작은경우((만14세가 도래하지않음))*/
    if(month < 0 || (month === 0 && today.getDate() < birthDate.getDate())){
        age--;
    }
    
    return age < 14;
}

/**
 * @param {String} psSeltVal (사례대상자신청여부 'Y', 'N')
 */
function isCaseMngSeCdYn(psSeltVal){
    
    /* 2023-01-25 YOO.CHI.HOON 대상자 등록시 사례진행정보가 예로 나오는데, 디딤/드림은 디폴트로 아니오가 디폴트 세팅*/
    if(ValueUtil.isNull(psSeltVal)) return false;
    
    if(app.lookup("opt_CASE_TRPR_NOAP_CS_SE_CD").style.hasClass("label")){
        app.lookup("opt_CASE_TRPR_NOAP_CS_SE_CD").style.removeClass("label require");
    }
    if(app.lookup("opt_CASE_TRPR_NOAP_CS_SE_CD").style.hasClass("label require")){
        app.lookup("opt_CASE_TRPR_NOAP_CS_SE_CD").style.removeClass("label");
    }
    
    var vcGrpFomLot = app.lookup("grpCaseInfo2").getLayout();
    if(psSeltVal == "Y"){
        if(msCrudType == "CREATE"){
            util.Control.reset(app, "cmb_CASE_TRPR_NOAP_CS_SE_CD");     
            util.DataMap.setValue(app, "dmDetail", "CASE_TRPR_APLY_YN", psSeltVal);
            util.DataMap.setValue(app, "dmDetail", "CASE_MNG_SE_CD", "02"); /* 사례관리구분코드*/            
                    
        }
        if(msCrudType == "UPDATE"){
            util.Control.reset(app, "cmb_CASE_TRPR_NOAP_CS_SE_CD");     
            util.DataMap.setValue(app, "dmDetail", "CASE_TRPR_APLY_YN", psSeltVal);
            util.DataMap.setValue(app, "dmDetail", "CASE_MNG_SE_CD", "02"); /* 사례관리구분코드*/               
        }        
        util.Control.setEnable(app, false, "cmb_CASE_TRPR_NOAP_CS_SE_CD");
        
        app.lookup("opt_CASE_TRPR_NOAP_CS_SE_CD").style.addClass("label");
        app.lookup("cmb_CASE_TRPR_NOAP_CS_SE_CD").userAttr("required", "N");   
                  
        // 2022-10-07 YOO.CHI.HOON 복지부서비스의뢰접수로 인하여 추가
        app.lookup("dmDetail").setValue("CASE_TRPR_NOAP_CS_SE_CD", null);
        app.lookup("dmDetail").setValue("CASE_TRPR_UNSL_CS_CN", null); /* 사례대상자미선정사유내용 input*/
        app.lookup("ipb_CASE_TRPR_UNSL_CS_CN").userAttr("required", "N");
        
        /* 사례대상자미선정사유내용*/
        if(app.lookup("opt_CASE_TRPR_UNSL_CS_CN").style.hasClass("label require")){
            app.lookup("opt_CASE_TRPR_NOAP_CS_SE_CD").style.removeClass("label require");            
            app.lookup("opt_CASE_TRPR_UNSL_CS_CN").style.addClass("label");
        }         
        
        vcGrpFomLot.setRowVisible(2, false);            

    }else if(psSeltVal == "N"){
        if(msCrudType == "CREATE"){
            util.DataMap.setValue(app, "dmDetail", "CASE_TRPR_APLY_YN", psSeltVal);
            util.DataMap.setValue(app, "dmDetail", "CASE_MNG_SE_CD", "01");
            util.Control.setEnable(app, true, "cmb_CASE_TRPR_NOAP_CS_SE_CD");
        }
        if(msCrudType == "UPDATE"){
            util.DataMap.setValue(app, "dmDetail", "CASE_TRPR_APLY_YN", psSeltVal);
            util.DataMap.setValue(app, "dmDetail", "CASE_MNG_SE_CD", "01");
            util.Control.setEnable(app, true, "cmb_CASE_TRPR_NOAP_CS_SE_CD");            
        }                  
        
        app.lookup("opt_CASE_TRPR_NOAP_CS_SE_CD").style.addClass("label require");  
        app.lookup("cmb_CASE_TRPR_NOAP_CS_SE_CD").userAttr("required", "Y");          
        
        vcGrpFomLot.setRowVisible(2, true);            
        util.Control.setFocus(app, "cmb_CASE_TRPR_NOAP_CS_SE_CD");
    }
    app.lookup("grpCaseInfo2").redraw();
}

/**
 * @param {String psSeltVal 
 * 사례진행정보 아니오('N') -> 사례미신정사유구분코드 ('99' - 기타)
 */
function isCaseTrprNoapCsSeCdEtc(psSeltVal){
    
    /* 2023-01-25 YOO.CHI.HOON 대상자 등록시 사례진행정보가 예로 나오는데, 디딤/드림은 디폴트로 아니오가 디폴트 세팅*/
    var newVal = app.lookup("cmb_CASE_TRPR_NOAP_CS_SE_CD").value;
    
    var vcGrpFomLot = app.lookup("grpCaseInfo2").getLayout();
    if (psSeltVal == "99") {
        app.lookup("opt_CASE_TRPR_UNSL_CS_CN").style.addClass("label require");
        app.lookup("ipb_CASE_TRPR_UNSL_CS_CN").userAttr("required", "Y");
        vcGrpFomLot.setRowVisible(3, true);
        util.Control.setFocus(app, "ipb_CASE_TRPR_UNSL_CS_CN");
    } else {
        app.lookup("opt_CASE_TRPR_UNSL_CS_CN").style.addClass("label");
        app.lookup("ipb_CASE_TRPR_UNSL_CS_CN").userAttr("required", "N");
        app.lookup("dmDetail").setValue("CASE_TRPR_UNSL_CS_CN", "");
        vcGrpFomLot.setRowVisible(3, false);
    }        
}

/**
 * @param {any} puValue
 * 개인식별번호여부에따라 발굴대상자의 개인정보를 보기위한 개인정보버튼 visible 여부
 */
function setPersonalBtn(puValue){
    
    /* 2023-02-01 여가부 협의사항(발굴대상자정보는 보고 개인정보는 별도로 확인)*/
    if(puValue){
        var grpLot = app.lookup("grp1").getLayout();    /* 그룹레이아웃*/
        grpLot.setColumnVisible(1, true);
        app.lookup("grp1").redraw(); 
    }
}

/**
 * 2022-11-09 YOO.CHI.HOON 단위업무별 화면셋팅 추가
 * @param {String} unitCode
 */
function unitSetting_fn(unitCode) {
    
    if (ValueUtil.isNull(unitCode)) return false;
    
    var grpData = app.lookup("grpData");
    var vcGrpDataFormLot = app.lookup("grpData").getLayout();
    var grdEmpymnInfo = app.lookup("grdEmpymnInfo");/* 사례공통정보 취업정보 그리드*/    
    
    // 2022-11-09 YOO.CHI.HOON 단위업무별 셋팅 정리 변경    
    switch (unitCode) {
        
        /* 지자체청소년안전망*/
        case "U01":
            break;
        /* 청소년상담복지센터*/
        case "U02":
            break;
        /* 학교밖청소년지원센터*/
        case "U03":
            /* 2022-12-14 통테3차 (학업중단사유를 입력해야하는 비고란은 필수표시가 빠져있음) 학교밖만 우선*/
            app.lookup("grdSchulwDscntc").header.getColumn(4).style.removeClass("label");
            app.lookup("grdSchulwDscntc").header.getColumn(4).style.addClass("label require");
            app.lookup("ipb_RM_CN3").userAttr("required", "Y");
            break;
        /* 청소년쉼터*/
        case "U04":
            /* 2023-05-10 학력상태 1개이상 필수입력요청  박지훈 선생님*/
            app.lookup("tabContents").getTabItemByID(2).text = (app.lookup("tabContents").getTabItemByID(2).text) + " *";            
            util.Tab.setSelectedTabItemById(app, "tabContents", 2);              
            break;
        /* 청소년자립지원관*/
        case "U05":
            /* 2023-05-10 학력상태 1개이상 필수입력요청  박지훈 선생님*/        
            app.lookup("tabContents").getTabItemByID(2).text = (app.lookup("tabContents").getTabItemByID(2).text) + " *";            
            util.Tab.setSelectedTabItemById(app, "tabContents", 2);              
            /* 2022-11-15 YOO.CHI.HOON 이명상이사님 추가요청(면접심사 탭)*/
            app.lookup("tabContents").getTabItemByID(7).visible = true;
            break;
        /*청소년회복지원*/
        case "U06":
            /* 2023-05-10 학력상태 1개이상 필수입력요청  박지훈 선생님*/        
            app.lookup("tabContents").getTabItemByID(2).text = (app.lookup("tabContents").getTabItemByID(2).text) + " *";            
            util.Tab.setSelectedTabItemById(app, "tabContents", 2);          
            break;
        /* 국립청소년디딤센터*/
        case "U07":
            /* 2022-10-19 발굴대상자 등록시 사진등록*/
            util.Control.setVisible(app, true, "btn_TRPR_PHOTO_ATFINO");
            /* 2022-11-09 주민등록번호 필수입력 require표기 class 추가*/
            app.lookup("opt_RRNO").style.removeClass("label");
            app.lookup("opt_RRNO").style.addClass("label require");
            app.lookup("opt_INDV_IDNTFC_CRTR_YMD").style.removeClass("label");
            app.lookup("opt_INDV_IDNTFC_CRTR_YMD").style.addClass("label require");
            break;
            /* 국립청소년인터넷드림마을*/
        case "U08":
            /* 2022-10-19 발굴대상자 등록시 사진등록*/
            util.Control.setVisible(app, true, "btn_TRPR_PHOTO_ATFINO");
            /* 2022-11-09 주민등록번호 필수입력 require표기 class 추가*/
            app.lookup("opt_RRNO").style.removeClass("label");
            app.lookup("opt_RRNO").style.addClass("label require");
            break;
            /* 이주배경청소년지원재단*/
        case "U09":
            /* 2022-07-29 YOO.CHI.HOON 대상자등록시 이주배경 고유 사용 컬럼 추가*/
            vcGrpDataFormLot.setRowVisible(1, true);
            /* 2022-10-19 발굴대상자 등록시 사진등록*/
            util.Control.setVisible(app, true, "btn_TRPR_PHOTO_ATFINO");
            
            /* 2023-04-28 취업시기 이주배경,내일이룸인경우만 보이도록*/          
             grdEmpymnInfo.columnVisible(9, true);                       
            break;
            /*내일이룸학교*/
        case "U10":
            /* 2022-10-12 YOO.CHI.HOON 이충수 매니저님 요청사항 (내일이룸 고유 심사대상자 추가컬럼)*/
            vcGrpDataFormLot.setRowVisible(2, true);
            /* 2022-10-19 발굴대상자 등록시 사진등록*/
            util.Control.setVisible(app, true, "btn_TRPR_PHOTO_ATFINO");
            /* 2022-11-09 주민등록번호 필수입력 require표기 class 추가*/
            app.lookup("opt_RRNO").style.removeClass("label");
            app.lookup("opt_RRNO").style.addClass("label require");
            app.lookup("opt_INDV_IDNTFC_CRTR_YMD").style.removeClass("label");
            app.lookup("opt_INDV_IDNTFC_CRTR_YMD").style.addClass("label require");
            
            /* 2023-04-28 취업시기 이주배경,내일이룸인경우만 보이도록*/          
             grdEmpymnInfo.columnVisible(9, true);             
            break;
        case "U11":
            /**/
            break;
        case "U12":
            /**/
            break;
        case "U13":
            /**/
            break;
        case "U14":
            /**/
            break;
        case "U15":
            /**/
            break;
    }
}

/** 단위업무 필수체크 
 * @param {String} unitCode
 */
function unitRequireChk_fn(unitCode) {
    
    /* 2022-11-09 YOO.CHI.HOON 단위업무 필수체크 정리 추가*/
    if (ValueUtil.isNull(unitCode)) return false;
    
    var grpData = app.lookup("grpData");
    var vcGrpDataFormLot = app.lookup("grpData").getLayout();
    var voDataMap = app.lookup("dmDetail");
    
    /* 학력상태 데이터셋*/
    var dsAcbgStts  = app.lookup("dsAcbgStts");    
    
    var boRet = true;
    // 2022-11-09 YOO.CHI.HOON 단위업무별 셋팅 정리 변경    
    switch (unitCode) {
        
        /* 청소년쉼터*/
        case "U04" :
        /* 청소년자립지원관*/
        case "U05" :
        /* 청소년회복지원관*/
        case "U06" :
            var rowCnt = dsAcbgStts.getRowCount();
            if(rowCnt <= 0){
                util.Msg.alert(app, "대상자의 학력상태가 입력되지 않았습니다.\n학력상태를 1개이상 입력바랍니다.", null, function(){
                    util.Tab.setSelectedTabItemById(app, "tabContents", 2);                
                }, "가족 및 대상자 환경 정보(학력상태)");
                boRet = false;
            }
            break;        
        
        /* 이주배경청소년지원재단*/
        case "U09":
            // 가족특성구분코드
//            app.lookup("cbg_FAM_CHAR_SE_CD_NM").userAttr("required", "Y");
//            if (!util.validate(app, "cbg_FAM_CHAR_SE_CD_NM")) {
//                boRet = false;
//            }
            break;
    }
    return boRet;
}

//=================================================================================
// [Control Event Function]
//=================================================================================
/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다. 
 * paSaveBtnId   : 저장 버튼 ID
 * paUpdateBtnId : 수정 버튼 ID
 * paDeleteBtnId : 삭제 버튼 ID
 * paInsertBtnId : 등록(신규) 버튼 ID
 */
function onBodyInit( /* cpr.events.CEvent */ e) {
    
    fn_callCommCd(); // 공통코드 조회    
    
    // 2022-06-28 YOO.CHI.HOON
    // Load 이벤트에 넣으면 깜빡임 - 않보이기 위해 화면 구성 랜더링시  조건 추가 
    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue) {
        var type = voInitValue["type"].toString();
        app.lookup("dmDetail").setValue("TYPE", "i"); // 상태코드 등록
        
        // READ : 수정가능 , READ_ONLY : 수정불가(읽기전용)
        if (type == "READ" || type == "READ_ONLY") {
            var sTrprInfoNo = (voInitValue["TRPR_INFO_NO"]) != "" ? voInitValue["TRPR_INFO_NO"] : "";
            // 2022-10-12 YOO.CHI.HOON 강화영 매니저님 요청 추가 (사례등록 화면 하단 대상자 등록버튼시 대상자의 정보를 보여줄수 있도록 해야함)        
            if (sTrprInfoNo != "" && sTrprInfoNo != null) {
                var voDsMap = app.lookup("dmSearch");
                voDsMap.setValue("TRPR_INFO_NO", voInitValue["TRPR_INFO_NO"]); // 대상자번호
                voDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwk); // 담당자의 단위업무구분
            }
            // 대상자 조회
            doDetail(type);
            
        } else if (type == "CREATE") {
            // 2022-12-02 개인정보제공동의여부는 "아니오"를 디폴트로 해주세요
            // 2023-05-08 개인정보 동의여부 '예' 로 변경요청
            app.lookup("dmDetail").setValue("PRVC_PVSN_AGRE_YN", "Y");
            app.lookup("dmDetail").setValue("PRTCR_AGRE_YN", "Y");
            app.lookup("dmDetail").setValue("PRVC_AGRE_YMD", vsToday);
            prvcPvsnAgreYnChk(app.lookup("dmDetail").getValue("PRVC_PVSN_AGRE_YN"));            
            
            util.Control.setFocus(app, "ipb_TRPR_NM"); // 화면 열릴시 대상자명 포커스 
            
            /* 등록호출화면별 사례대상자유형 셋팅*/
            if(ValueUtil.isNull(voInitValue["CASE_TRPR_TYPE_SE_CD"])){
                app.lookup("dmDetail").setValue("CASE_TRPR_TYPE_SE_CD", "01");
            }else{
                app.lookup("dmDetail").setValue("CASE_TRPR_TYPE_SE_CD", voInitValue["CASE_TRPR_TYPE_SE_CD"]);
            }
            
            // 2022-07-05 YOO.CHI.HOON 
            app.lookup("dmDetail").setValue("RCPT_PIC_NO", enfsnNo); // 담당자번호 session 로그인정보
            app.lookup("dmDetail").setValue("RCPT_PIC_NM", userNm); // 담당자명 session 로그인정보 
            app.lookup("dmDetail").setValue("RCPT_INST_NO", instNo); // 담당자소속번호 session 로그인정보
            app.lookup("dmDetail").setValue("RCPT_INST_NM", instNm); // 담당자소속기관명 session 로그인정보
            
            // 2022-11-24 YOO.CHI.HOON (대상자등록화면 검토 및 질의 여가부 요청 수정)
            app.lookup("dmDetail").setValue("SRVC_CTRT_AGRE_YN", "Y");
            
            /*  2023-01-20 대상자 등록시 사례진행정보가 예로 나오는데, 디딤/드림은 디폴트로 아니오가 디폴트 세팅*/
            if(untTaskwk =='U07' || untTaskwk == 'U08'){
                app.lookup("dmDetail").setValue("CASE_TRPR_APLY_YN", "N");
                isCaseMngSeCdYn('N');
            }else{
                app.lookup("dmDetail").setValue("CASE_TRPR_APLY_YN", "Y");
                isCaseMngSeCdYn('Y');
            }          
            
            /* 2023-04-27 YOO.CHI.HOON 발굴대상자등록시 가족구성형태, 주거형태, 사회보장구분 기본값을 미확인으로 선택되어있게요청(오픈전잔여업무)*/
            app.lookup("dmDetail").setValue("FAM_SHAPE_SE_CD"    , "09"); // 가족구성형태
            app.lookup("dmDetail").setValue("RESIDE_SHAPE_SE_CD" , "07"); // 주거형태
            app.lookup("dmDetail").setValue("PBLAST_SE_CD"       , "05"); // 사회보장구분              
            
            var grpData = app.lookup("grpData");
            var vcGrpDataFormLot = app.lookup("grpData").getLayout();
            
            // 2022-09-26 YOO.CHI.HOON 강화영 매니저님 요청 (교육청, 경찰청 연계시에는 불필요하게 입력정보가 있으니 HIDDEN요청)
            if (!ValueUtil.isNull(voInitValue["LINK_TYPE"])) {
                // 경찰청[POLICE], 교육청
                if ("POLICE" == voInitValue["LINK_TYPE"]) {
                    
                    var vcGrdPrvsSubFormLot = app.lookup("grpPrvcSub").getLayout();
                    
                    util.Control.setVisible(app, false, "btnIndvIdntfcReg2");
                    
                    vcGrpDataFormLot.setRowVisible(3, false); // 사례정보
                    vcGrpDataFormLot.setRowVisible(7, false); // 사례공통정보
                }
            }
        } else {
            type = "UPDATE";
        }
        /* 팝업 오픈시 단위별 화면셋팅*/
        unitSetting_fn(untTaskwk);
        fn_setDtlCrud(type);
    }
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange( /* cpr.events.CPropertyChangeEvent */ e) {
    
    if (e.property == "type") {
        if (e.newValue == "READ") {
            
            msCrudType = "READ";
            
        } else if (e.newValue == "CREATE") {
            
            msCrudType = "CREATE";
            app.lookup("dmDetail").setValue("TYPE", "i"); // 상태코드 등록
            
            // 화면 열릴시 대상자명 포커스
            util.Control.setFocus(app, "ipb_TRPR_NM");
        }
        
    } else if (e.property == "data") {
        
        app.lookup("dmSearch").build(e.newValue);
        doDetail(); // 상세조회
    }
    fn_setDtlCrud(msCrudType);
    
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick( /* cpr.events.CMouseEvent */ e) {
    
    var btnSave = e.control;
    if(!ValueUtil.isNull(app.lookup('dmDetail').getValue("TRPR_TELNO"))){
        app.lookup('dmDetail').setValue('TRPR_TELNO', app.lookup('dmDetail').getValue("TRPR_TELNO").split('-').join(''));    
    }
    if(!ValueUtil.isNull(app.lookup('dmDetail').getValue("MBL_TELNO"))){
        app.lookup('dmDetail').setValue('MBL_TELNO', app.lookup('dmDetail').getValue("MBL_TELNO").split('-').join(''));    
    }
    
    // 미지원/삭제 코드 선택 확인
    var bFlag = true;
    var sMsg = "";
    
    var comList = AppUtil.getComponentList(app, "grpData", "combobox");
    for (var i = 0; i < comList.length; i++) {
        var comObj = comList[i];
        
        var sText = comObj.text;
        var sFiledLabel = comObj.fieldLabel;
        
        if (comObj.enabled && !comObj.readonly) {
            if (sText.indexOf('삭제') > -1 || sText.indexOf('미지원') > -1) {
                bFlag = false;
                
                if (ValueUtil.isNull(sMsg)) {
                    sMsg = sFiledLabel + "을(를) 확인해 주세요.";
                } else {
                    sMsg = sMsg + "\n" + sFiledLabel + "을(를) 확인해 주세요.";
                }
            }
        }
    }
    
    comList = AppUtil.getComponentList(app, "grpData", "radiobutton");
    for (var i = 0; i < comList.length; i++) {
        var comObj = comList[i];
        
        var sText = comObj.text;
        var sFiledLabel = comObj.fieldLabel;
        
        if (comObj.enabled && !comObj.readonly) {
            if (sText.indexOf('삭제') > -1 || sText.indexOf('미지원') > -1) {
                bFlag = false;
                
                if (ValueUtil.isNull(sMsg)) {
                    sMsg = sFiledLabel + "을(를) 확인해 주세요.";
                } else {
                    sMsg = sMsg + "\n" + sFiledLabel + "을(를) 확인해 주세요.";
                }
            }
        }
    }
    
    if (!bFlag) {
        util.Msg.alert(app, sMsg);
        return false;
    }
    
    // 2022-07-05 YOO.CHI.HOON
    // 프리폼 필수값 유효성 체크 (저장 confirm 전에 체크)
    if (!util.validate(app, "grpPrvcSub")) return false; // 대상자정보
    
    // 단위업무구분 주민번호 필수입력 여부 체크
    if ('Y' == rrnoCheckYn() || 'y' == rrnoCheckYn()) {
        var sRrno = app.lookup("dmDetail").getValue("RRNO");
        if (ValueUtil.isNull(sRrno) || sRrno == "") {
            util.Msg.alert(app, ("주민번호가 입력되지 않았습니다.\n" + unitCodeNm + "(은/는) 주민등록입력 필수입니다."), null, function() {
                util.Control.setFocus(app, "mse_RRNO");
            }, "주민등록번호");
            return false;
        }
    }
    
    // 2022-07-21 YOO.CHI.HOON
    // 주민번호 및 개인식별번호 다시한번 체크;
    if (!rrnoValidationChk()) return false;
    
    // 2022-10-11 YOO.CHI.HOON 단위테스트 결함사항으로 인한 추가
    var sRrno = app.lookup("dmDetail").getValue("RRNO"); /* 주민등록번호*/
    var sTrprBrthYmd = app.lookup("dmDetail").getValue("TRPR_BRTH_YMD"); /* 대상자생년월일*/
    var sSxdcSeCd = app.lookup("dmDetail").getValue("SXDC_SE_CD"); /* 대상자성별*/
    if (!ValueUtil.isNull(sRrno) || sRrno != "") {
        
        // 성별
        var chkRrnoSxdc = "";
        chkRrnoSxdc = rrnoSxdcChk(sRrno);
        if (sRrno != null) {
            if (sSxdcSeCd != chkRrnoSxdc) {
                var psMsgId = "대상자의 선택한 성별(" + (sSxdcSeCd == "M" ? "남자" : sSxdcSeCd == "X" ? "미확인" : "여자") + ")과 주민등록 번호의 성별(" + (chkRrnoSxdc == "M" ? "남자" : "여자") + ")이 상이합니다. 확인 후 재입력 바랍니다.\n ";
                util.Msg.alert(app, psMsgId, null, function() {
                    util.Control.setFocus(app, "rdb_SXDC_SE_CD");
                }, "주민등록번호 성별");
                return false;
            }
            
            // 생년월일
            var chkRrnoBrthYmd = "";
            chkRrnoBrthYmd = rrnoBrdtChk(sRrno);
            
            if (sTrprBrthYmd != chkRrnoBrthYmd) {
                var psMsgId = "대상자의 입력한 생년월일과(" + (sTrprBrthYmd) + ")과 주민등록 번호의 생년월일이(" + (chkRrnoBrthYmd) + ")이 상이합니다. 확인 후 재입력 바랍니다.";
                util.Msg.alert(app, psMsgId, null, function() {
                    util.Control.setFocus(app, "rdb_SXDC_SE_CD");
                }, "주민등록번호 성별");
                return false;
            }
        }
    }
    
    // 이메일 값 유효성 체크(필수값이 아니므로 값 존재시에만 체크)
    var vsEmailAddr = app.lookup("dmDetail").getValue("EML_ADDR");
    if (!ValueUtil.isNull(vsEmailAddr)) {
        if (!util.Validator.emailCheck(vsEmailAddr)) {
            util.Msg.alert(app, "WRN-M016", "이메일", null, null, app.lookup("cmnEmailAddr"));
            return false;
        }
    }
    
    var vsPrtcrEmailAddr = app.lookup("dmDetail").getValue("PRTCR_EML_ADDR");
    if (!ValueUtil.isNull(vsPrtcrEmailAddr)) {
        if (!util.Validator.emailCheck(vsPrtcrEmailAddr)) {
            util.Msg.alert(app, "WRN-M016", null, null, null, app.lookup("cmnPrtcrEmailAddr"));
            return false;
        }
    }
    
    if (!util.validate(app, "cmb_FAM_SHAPE_SE_CD")) return false; // 가족구성형태
    // 가족구성형태 기타 -> 기타사유입력 
    var vsCmbFamShapeSeCd = app.lookup("cmb_FAM_SHAPE_SE_CD").value;
    var vsIpbResideShapeEtcSeCd = app.lookup("ipb_FAM_SHAPE_ETC_CN").value;
    if (vsCmbFamShapeSeCd == 99 || vsCmbFamShapeSeCd == "99") {
        if (vsIpbResideShapeEtcSeCd == null || vsIpbResideShapeEtcSeCd == "") {
            util.Msg.alert(app, "가족구성형태 기타사유를 입력 바랍니다.", null, function() {
                app.lookup("ipb_FAM_SHAPE_ETC_CN").focus();
            }, "가족구성형태");
            return false;
        }
    }
    if (!util.validate(app, "cmb_RESIDE_SHAPE_SE_CD")) return false; // 주거형태    
    // 주거형태코드 기타 -> 기타사유입력 
    var vsCmbResideShapeSeCd = app.lookup("cmb_RESIDE_SHAPE_SE_CD").value;
    if (vsCmbResideShapeSeCd == 99 || vsCmbResideShapeSeCd == "99") {
        var vsIpbResideShapeSeCd = app.lookup("ipb_RESIDE_SHAPE_SE_CD").value;
        if (vsIpbResideShapeSeCd == null || vsIpbResideShapeSeCd == "") {
            util.Msg.alert(app, "주거형태 기타사유를 입력 바랍니다.", null, function() {}, "주거형태");
            return false;
        }
    }
    
    // 사회보장구분 필수입력 추가 (2022-11-14)
    // 용어 수정 요청 공적부조구분 → 사회보장구분  *반드시 입력하도록 조치(필수값)
    if (!util.validate(app, "cmb_PBLAST_SE_CD")) return false; // 사회보장구분(이전 공적부조구분)    
    if (!util.validate(app, "sipb_RCPT_RQST_COURS_SE_NM")) return false; // 의뢰경로  
    
    var sRcptRqstCoursSeCd = app.lookup("dmDetail").getValue("RCPT_RQST_COURS_SE_CD");
    if(sRcptRqstCoursSeCd == '99999999'){
        if (!util.validate(app, "ipb_RCPT_RQST_COURS_ETC_CN")) return false;
    }    
    
    // 가족특성코드 기타 -> 기타사유입력 
    var vsCmbFamCharSeNm = app.lookup("cbg_FAM_CHAR_SE_CD_NM").value;
    var vsIpbFamCharEtcCn = app.lookup("ipb2").value;
    if (vsCmbFamCharSeNm == 99 || vsCmbFamCharSeNm == "99") {
        if (vsIpbFamCharEtcCn == null || vsIpbFamCharEtcCn == "") {
            util.Msg.alert(app, "가족특성 기타사유를 입력 바랍니다.", null, function() {
                app.lookup("ipb2").focus();
            }, "가족특성");
            return false;
        }
    }    
    
    // 사례대상자미신청사유구분코드 ( 기타 : 99,  기타일경우 기타입력 체크 )
    var vsCaseTrprNoapCsSeCd = app.lookup("dmDetail").getValue("CASE_TRPR_NOAP_CS_SE_CD");
    if (vsCaseTrprNoapCsSeCd == "99") {
        if (!util.validate(app, "ipb_CASE_TRPR_UNSL_CS_CN")) return false; // 사례대상자미선정사유내용
    }
    
    // 메신저아이디
    var vsSnsSeCd = app.lookup("dmDetail").getValue("SNS_SE_CD");
    var vsMsngrId = app.lookup("dmDetail").getValue("MSNGR_ID");
    
    if (vsSnsSeCd != "" || vsSnsSeCd != null) {
        if (vsMsngrId == "" && vsMsngrId == null) {
            util.Msg.alert(app, "메신저아이디가 입력되지 않았습니다.", null, function() {
                util.Control.setFocus(app, "ipb_MSNGR_ID");
            }, "메신저아이디");
            return false;
        }
    }
    if (vsMsngrId != "") {
        if (vsSnsSeCd == "" && vsMsngrId != null) {
            util.Msg.alert(app, "SNS구분이 입력되지 않았습니다.", null, function() {
                util.Control.setFocus(app, "cmb_SNS_SE_CD");
            }, "SNS구분");
            return false;
        }
    }
    
    if (!util.validate(app, "grpCaseInfo2")) return false; // 사례정보 컬럼    
    
    var vsRdbAgreYn = app.lookup("dmDetail").getValue("PRVC_PVSN_AGRE_YN");
    var vsPrtcrAgreYn = app.lookup("dmDetail").getValue("PRTCR_AGRE_YN");    
    if ("Y" == vsRdbAgreYn) {
        
        if(vsPrtcrAgreYn == 1){
            util.Msg.alert(app, "개인정보동의자(는) 필수 입력 항목입니다.");
            return false;
        }        
        
        // 2022-11-24 YOO.CHI.HOON 개인정보 수입˙이용 및 제공동의 변경(여가부 요청)
        /* 만 14세미만은 법정대리인의 동의를 받아야함*/
        var sPrvcPvsnAgrAsettSeCd = app.lookup("dmDetail").getValue("PRTCR_AGRE_YN"); /* 본인 : Y, 법정대리인 : N*/
        var sPrvcPvsnAgreYmd = app.lookup("dmDetail").getValue("PRVC_AGRE_YMD"); /* 개인정보동의일자*/
        if (isTodayChk(sPrvcPvsnAgreYmd) < 0) {
            util.Msg.alert(app, "개인정보동의일자가 현재일 이후로 입력 되었습니다.\n동의일자를 확인/수정 바랍니다.", null, function() {
                util.Control.setFocus(app, "dti_PRVC_AGRE_YMD");
            }, "개인정보동의일자");
            return false;
        }
        if (!util.validate(app, "grp16")) return false; // 개인정보동의여부관련 컬럼
        if (isUnder14Chk(sTrprBrthYmd)) {
            if (sPrvcPvsnAgrAsettSeCd == "Y") {
                util.Msg.alert(app, "만 14세미만인경우 법정대리인의 동의를 받아야합니다.", null, function() {
                    util.Control.setFocus(app, "rdb_PRVC_PVSN_AGR_ASETT_SE_CD");
                }, "개인정보동의자");
                return false;
            }
        }
    }
    
    // 보호자정보 (대상자관계만 입력 후 저장시 보호자명 입력 안내)
    var sTrprRelSeCd = app.lookup("dmDetail").getValue("FAM_REL_SE_CD");
    if (!ValueUtil.isNull(sTrprRelSeCd) && sTrprRelSeCd != "" && sTrprRelSeCd != null) {
        if (!util.validate(app, "ipb_PRTCR_NM")) return false; // 보호자명        
    }
        
    if (!util.validate(app, "grdFamInfo", "필수체크")) return false; // 사례대상자가족
    
    if (!util.validate(app, "grdAcbgStts", "필수체크")) return false; // 학력상태
    
    var dsAcbgStts = app.lookup("dsAcbgStts");
    var rowCnt     = dsAcbgStts.getRowCount();
    
    if(rowCnt > 0){
            for(var i=0; i < rowCnt; i++){
                        
            var outcSeCd  = dsAcbgStts.getValue(i, "OUTC_SE_CD"); /* 성과구분코드*/
            var mtcltnYmd = dsAcbgStts.getValue(i, "MTCLTN_YMD"); /* 입학일자*/
            var grdtnYmd  = dsAcbgStts.getValue(i, "GRDTN_YMD");  /* 졸얼입자*/
            
            
            var iMtcltnYmd = Number(mtcltnYmd);
            var iGrdTnyMD  = Number(grdtnYmd);
            
            var psTitle = "";
            var psMsgId = "";
            if(iMtcltnYmd != 0 && iGrdTnyMD != 0){
                if(iMtcltnYmd > iGrdTnyMD){
                
                psTitle = "졸업일자";
                psMsgId = "졸업일자가 입학일자 이전으로 입력되었습니다.\n졸업일자를 확인 후 다시 입력 바랍니다.";
                util.Msg.alert(app, psMsgId, null, function() {}, psTitle);
                return false;
                }
            }
//            var iOutcSeCd  = Number(outcSeCd);
//            if(iOutcSeCd == 2){ /* 성과등록*/
//                if(iMtcltnYmd == '' || iMtcltnYmd == null){
//                    psTitle = "입학일자";
//                    psMsgId = "성과등록시 입학일자를 입력바랍니다.";
//                    util.Msg.alert(app, psMsgId, null, function() {}, psTitle);
//                    return false;
//                }
//            }
        }
    }
    
    if (!util.validate(app, "grdSchulwDscntc", "필수체크")) return false; // 중단상태
    if (!util.validate(app, "grdEmpymnInfo", "필수체크")) return false; // 취업정보

    //if (!util.validate(app, "grdEmpymnInfo", "필수체크")) return false; // 취업정보
    var dsEmpymnInfo = app.lookup("dsEmpymnInfo");
    for(var i = 0; i < dsEmpymnInfo.getRowCount(); i++){
        var laborSttsSeCd = dsEmpymnInfo.getValue(i, "LABOR_STTS_SE_CD"); // 근로상태
        var msgRow = i+1;
        var msgText = "취업정보탭 " + msgRow;
        if(ValueUtil.isNull(laborSttsSeCd)){
            util.Msg.alert(app, msgText + "행의 근로상태를 선택하세요.")
            return false;
        }
        if(laborSttsSeCd == "01"){ // 취업
            var coNm = dsEmpymnInfo.getValue(i, "CO_NM")
            if(ValueUtil.isNull(coNm)){
                util.Msg.alert(app, msgText + "행의 취업기관명을 입력하세요.")
                return false;
            }
            var jncmpYmd = dsEmpymnInfo.getValue(i, "JNCMP_YMD")
            if(ValueUtil.isNull(jncmpYmd)){
                util.Msg.alert(app, msgText + "행의 취업일자를 입력하세요.")
                return false;
            }
        }
        
        var iJncmpYmd  = Number(dsEmpymnInfo.getValue(i, "JNCMP_YMD"));
        var iRetireYmd = Number(dsEmpymnInfo.getValue(i, "RETIRE_YMD"));
        if(iJncmpYmd != 0 && iRetireYmd != 0){
            if(iJncmpYmd > iRetireYmd){
                    psTitle = "퇴직일자";
                    psMsgId = "퇴직일자가 취업일자 이전으로 입력되었습니다.\n퇴직일자를 확인 후 다시 입력 바랍니다.";            
                
                util.Msg.alert(app, psMsgId, null, function(){
                }, psTitle);
                return false;
            }
        }        
        
        var iOutcSeCd  = Number(outcSeCd);
        if(iOutcSeCd == 2){ /* 성과등록*/
            if(iJncmpYmd == '' || iJncmpYmd == null){
                psTitle = "취업일자";
                psMsgId = "성과등록시 취업일자 입력바랍니다.";
                util.Msg.alert(app, psMsgId, null, function() {}, psTitle);
                return false;
            }
        }         
    }    
    
    if (!util.validate(app, "grdQlfcInfo", "modify", "필수체크")) return false; // 자격정보    
    
    var dsQlfcInfo = app.lookup("dsQlfcInfo");
    var rowCnt     = dsQlfcInfo.getRowCount();
    
    if(rowCnt > 0){
            for(var i=0; i < rowCnt; i++){
                        
            var outcSeCd      = dsQlfcInfo.getValue(i, "OUTC_SE_CD"); /* 성과구분코드*/
            var acqsYmd       = dsQlfcInfo.getValue(i, "ACQS_YMD"); /* 취득일자*/
            var qlfcExpryYmd  = dsQlfcInfo.getValue(i, "QLFC_EXPRY_YMD");  /* 만료일자*/
            
            var iAcqsYmd       = Number(acqsYmd);
            var iQlfcExpryYMD  = Number(qlfcExpryYmd);
            
            var psTitle = "";
            var psMsgId = "";
            if(iAcqsYmd != 0 && iQlfcExpryYMD != 0){
                if(iAcqsYmd > iQlfcExpryYMD){
                
                psTitle = "취득일자";
                psMsgId = "자격만료일자가 취득일자 이전으로 입력되었습니다.\n자격만료일자를 확인 후 다시 입력 바랍니다.";
                util.Msg.alert(app, psMsgId, null, function() {}, psTitle);
                return false;
                }
            }
            var iOutcSeCd  = Number(outcSeCd);
            if(iOutcSeCd == 2){ /* 성과등록*/
                if(iAcqsYmd == '' || iAcqsYmd == null){
                    psTitle = "취득일자";
                    psMsgId = "성과등록시 자격증 취득일자 입력바랍니다.";
                    util.Msg.alert(app, psMsgId, null, function() {}, psTitle);
                    return false;
                }
            }
        }
    }    
    
    // 단위업무구분 필수체크
    if (false == unitRequireChk_fn(untTaskwk)) return false;
    
    // 2022-07-19 YOO.CHI.HOON - 화면 리뷰후 개인식별항목 최소 1개 입력 조건 추가 indvIdntfcPrvsonChk()
    if (indvIdntfcPrvsonChk()) {
        
        var sState = app.lookup("dmDetail").getValue("TYPE");
        var boRrnoVal = app.lookup("dmDetail").getBoolean("RRNO"); // 주민등록번호
        var YnChk = app.lookup("cbx_INDV_IDNTFC_INFO_UNIPT_CS_CN").value; // 개인정보 입력여부
        
        /* 2022-10-28 YOO.CHI.HOON 강화영 매니저님 요청
        저장 전에 개인정보 부분에 동의가 되어 있지 않으면 confirm 만 띄워주세요("개인정보동의 확인 바랍니다. 계속 진행하시겠습니까?")
        개인정보가 동의 되어 있는경우, 파일갯수를 확인하여 0건이면 confirm만 띄워주세요("개인정보동의시 관련파일은 추후에라도 업로드 바랍니다. 계속 진행하시겠습니까?")
        부동의나 파일이 없어도 저장은 가능합니다. */
        var sPrvcYn = app.lookup("dmDetail").getValue("PRVC_PVSN_AGRE_YN"); /* 개인정보동의여부*/
        var sSrvcYn = app.lookup("dmDetail").getValue("SRVC_CTRT_AGRE_YN"); /* 서비스계약동의여부*/
        
        if (ValueUtil.isNull(sPrvcYn)) {
            var psTitle = "개인정보동의여부";
            var psMsgId = "개인정보동의 확인 바랍니다.\n계속 진행하시겠습니까?";
            
            if(msCrudType == 'UPDATE'){
                
                util.Msg.confirm(app, psMsgId, null, function() {
                    trprCaseDuplChk();
                }, function() {
                    psTitle = "대상자 저장";
                    util.Msg.alert(app, "저장이 취소 되었습니다.", null, function() {
                        util.Control.setFocus(app, "rdb_PRVC_PVSN_AGRE_YN");
                    }, psTitle);
                }, psTitle);                
            }else if(msCrudType == 'CREATE'){
                
                util.Msg.confirm(app, psMsgId, null, function() {
                    trprSave_fn();
                }, function() {
                    psTitle = "대상자 저장";
                    util.Msg.alert(app, "저장이 취소 되었습니다.", null, function() {
                        util.Control.setFocus(app, "rdb_PRVC_PVSN_AGRE_YN");
                    }, psTitle);
                }, psTitle);                
            }  
        } else if (!ValueUtil.isNull(sPrvcYn)) {

            if(msCrudType == 'UPDATE'){
           
                if ("Y" == sPrvcYn) {
                    var fildUpload = app.lookup("cmnMultifileUpload1");
                    var fileLen = fildUpload.getFileList().length;
                    
                    if (fileLen <= 0) {
                        var psTitle = "개인정보 파일";
                        var psMsgId = "개인정보동의시 관련파일은 추후에라도 업로드 바랍니다.\n계속 진행하시겠습니까?"
                        util.Msg.confirm(app, psMsgId, null, function() {
                            trprCaseDuplChk();
                        }, function() {
                            psTitle = "대상자 저장";
                            util.Msg.alert(app, "저장이 취소 되었습니다.", null, function() {
                                util.Control.setFocus(app, "rdb_PRVC_PVSN_AGRE_YN");
                            }, psTitle);
                        }, psTitle);
                    } else {
                        trprCaseDuplChk();
                    }
                } else {
                    trprCaseDuplChk();
                }                
            }else if(msCrudType == 'CREATE'){
                
                if ("Y" == sPrvcYn) {
                    var fildUpload = app.lookup("cmnMultifileUpload1");
                    var fileLen = fildUpload.getFileList().length;
                    
                    if (fileLen <= 0) {
                        var psTitle = "개인정보 파일";
                        var psMsgId = "개인정보동의시 관련파일은 추후에라도 업로드 바랍니다.\n계속 진행하시겠습니까?"
                        util.Msg.confirm(app, psMsgId, null, function() {
                            trprSave_fn();
                        }, function() {
                            psTitle = "대상자 저장";
                            util.Msg.alert(app, "저장이 취소 되었습니다.", null, function() {
                                util.Control.setFocus(app, "rdb_PRVC_PVSN_AGRE_YN");
                            }, psTitle);
                        }, psTitle);
                    } else {
                        trprSave_fn();
                    }
                } else {
                    trprSave_fn();
                }                
            }
        }
        
        /**
         * 2023-03-22 사례로 기 등로고딘 대상자의 사례관리구분코드 저장전 체크 로직 추가
         */        
        function trprCaseDuplChk(){
            var boCaseChk = true;
            /* 2023-03-22 사례로 기 등록된 대상자의 사례관리구분코드 저장전 체크 로직 추가*/    
                /* 사례관리구분코드가 사례대상자미선정이나 사례대상자신청(대기상태)인경우*/
                var sCaseMngSeCd = app.lookup("dmDetail").getValue("CASE_MNG_SE_CD");
                if(sCaseMngSeCd == '01' || sCaseMngSeCd == '02'){
                    
                    util.Submit.send(app, "subCase", function(pbSuccess) {
                        if (pbSuccess) {
                            
                            var sTrprCnt = app.lookup("subCase").getMetadata("TRPR_CNT");
                            var iTrprCnt = ValueUtil.fixNumber(sTrprCnt);
                            
                            if(iTrprCnt > 0){
                                boCaseChk = false;                
                            }
                        }
                        if(boCaseChk == false){
                            util.Msg.alert(app, "사례 대상자로 등록 되었습니다. \n화면을 갱신하여 다시 수정해주시기 바랍니다.");
                            return false;
                        }else{
                            trprSave_fn();
                        }     
                    });            
                }else{
                    trprSave_fn();
                }
        }         
    }
}

// 개인정보제공동의여부 추가로 function()으로 변경    
function trprSave_fn() {
    
    var psMsgId = " 입력하신 대상자 정보를 저장 하시겠습니까?";
    /* 2023-05-25 주민번호 입력시 저장전에 massage : 저장되는 주민번호는 이후 수정이 불가능 합니다. 계속진행 하시겠습니까?*/
    var rrno = app.lookup("dmDetail").getValue("RRNO");
    var indvIdntfcNo = app.lookup("dmDetail").getValue("INDV_IDNTFC_NO");
    if(msCrudType == "CREATE"){
        if(rrno != "" && rrno != null && rrno.toString().length == 13){
            psMsgId = "저장되는 주민번호는 이후 수정이 불가능 합니다.\n계속진행 하시겠습니까?";
        }
    }
    
    if(msCrudType == "UPDATE"){
        var mse_RRNO = app.lookup("mse_RRNO");
        if(rrno != "" && rrno != null && rrno.toString().length == 13){

            /* 주민번호 신규입력*/
            if(mse_RRNO.readOnly == false){
                psMsgId = "저장되는 주민번호는 이후 수정이 불가능 합니다.\n계속진행 하시겠습니까?";
            }else{
            /* 주민번호 기존있음*/
                
            }
        }        
    }         
    
    // 2022-10-28 YOO.CHI.HOON 강화영 매니저님 요청 (개인정보 동의여부 및 다중파일업로드)
    // 개인정보동의여부, 서비스계약동의여부 폼 추가로 인한 다중파일업로드 컨트롤
    var vcMultifileUpload = app.lookup("cmnMultifileUpload1");                        
            util.Msg.confirm(app, psMsgId, null, function() {
                vcMultifileUpload.send(doSave);
            }, function() {
                return false;
        }, "저장확인");
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick( /* cpr.events.CMouseEvent */ e) {
    
    var btnUpdate = e.control;
    
    fn_setDtlCrud("UPDATE");
}

/*
 * "삭제" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick( /* cpr.events.CMouseEvent */ e) {
    
    var btnDelete = e.control;
    
    var retMap = trprDeleteCondition();
    
    var psTitle = '대상자 삭제';
    var psMsgId = '삭제요청한 대상자는 ' + retMap["CASE_MNG_SE_NM"] +  " 대상자로 삭제가 불가합니다.";
    if(retMap["CASE_MNG_SE_CD"] == '04'){
//        console.log(retMap["CASE_MNG_SE_CD"]);
        util.Msg.alert(app, (psMsgId), null, function(){}, psTitle);
        return;    
    }
    
    var psMsgId = '삭제요청한 대상자는 ' + retMap["CASE_TRPR_TYPE_SE_NM"] +  " 대상자로 삭제가 불가합니다.";
    if(retMap["CASE_TRPR_TYPE_SE_CD"] != '01'){
//        console.log(retMap["CASE_TRPR_TYPE_SE_CD"]);
        util.Msg.alert(app, (psMsgId), null, function(){}, psTitle);
        return;    
    }
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subRegCntNm", function(pbSuccess) {
        if (pbSuccess) {
         
         var voDatMap = app.lookup("dmRegCntNm");
         
         var iDscsnCnt = ValueUtil.fixNumber(voDatMap.getValue("DSCSN_CNT"));
         var iOutrcvCnt = ValueUtil.fixNumber(voDatMap.getValue("OUTRC_CNT"));
         var iEmrgIntrvnCnt = ValueUtil.fixNumber(voDatMap.getValue("EMRG_INTRVN_CNT"));
         var iLinkMohwCnt = ValueUtil.fixNumber(voDatMap.getValue("LINK_MOHW_CNT"));
         var iLinkTrprCnt   = ValueUtil.fixNumber(voDatMap.getValue("LINK_TRPR_CNT"));
         var iTlPhonCnt     = ValueUtil.fixNumber(voDatMap.getValue("TL_PHON_CNT"));         
         
         var sDscsnNm = app.lookup("dmRegCntNm").getValue("DSCSN_NM");
         var sOutrcNm = app.lookup("dmRegCntNm").getValue("OUTRC_NM"); 
         var sEmrgIntrvnNm = app.lookup("dmRegCntNm").getValue("EMRG_INTRVN_NM"); 
         var sLinkMohwNm = app.lookup("dmRegCntNm").getValue("LINK_MOHW_NM"); 
         var sLinkTrprNm    = app.lookup("dmRegCntNm").getValue("LINK_TRPR_NM"); 
         var sTlPhonNm      = app.lookup("dmRegCntNm").getValue("TL_PHON_NM");          
    
       // ==> "XX에 등록되어 있습니다. 확인 요청드립니다." 로 메세지를 출력해주시기 바랍니다.
        var psTitle = '대상자 정보';
        var psMsgId = '에 등록되어 있습니다. 확인 요청드립니다';
        
        if(iDscsnCnt > 0){
            psMsgId = (sDscsnNm + psMsgId);
            util.Msg.alert(app, psMsgId, null, function(){}, psTitle);    
            return;
        }else if(iOutrcvCnt > 0){
            psMsgId = (sOutrcNm + psMsgId);
            util.Msg.alert(app, psMsgId, null, function(){}, psTitle);    
            return;
        }else if(iEmrgIntrvnCnt > 0){
            psMsgId = (sEmrgIntrvnNm + psMsgId);
            util.Msg.alert(app, psMsgId, null, function(){}, psTitle);    
            return;
        }else if(iLinkMohwCnt > 0){
            psMsgId = (sLinkMohwNm + psMsgId);
            util.Msg.alert(app, psMsgId, null, function(){}, psTitle);    
            return;
        }else if(iLinkTrprCnt > 0){
            psMsgId = (sLinkTrprNm + psMsgId);
            util.Msg.alert(app, psMsgId, null, function(){}, psTitle);    
            return;
        }else if(iTlPhonCnt > 0){
            psMsgId = (sTlPhonNm + psMsgId);
            util.Msg.alert(app, psMsgId, null, function(){}, psTitle);    
            return;
        }
        
        util.Msg.confirm(app, "CRM-M002", null, function() {
            // 삭제 하시겠습니까?
            
            doDelete(); // 상세삭제
        }, function() {
            
        }, "삭제확인");
         
            
        }
    });
}


/**
 *  사례대상자유형구분코드명, 사례관리구분코드명 return
 */
function trprDeleteCondition(){
    
    /**
     * 대상자삭제 기준
    1. CASE_MNG_SE_CD(사례관리구분코드) : 01(사례대상자미선정),02(사례대상자신청(대기상태))
    2. CASE_TRPR_TYPE_SE_CD(사례대상자유형구분코드) : 01(직접발굴대상자)
    ==> 발굴상담, 긴급구조, 1388전화상담, 아웃리치 에 한건 이상 등록시 삭제 불가
    ==> 복지부연계요청이 한번 이상 있을시 삭제 불가
     */

    /** 삭제
     * 1. 대상자 삭제에 사용여부를 추가해주시고 관련 select 에 일괄 적용 해주세요
        2. 발굴상담, 긴급구조, 1388전화상담, 아웃리치 에서 한건 이상있을때 
        ==> "XX에 등록되어 있습니다. 확인 요청드립니다." 로 메세지를 출력해주시기 바랍니다.
        ==> 관련하여 각 테이블에 사용여부 확인도 해주시기 바랍니다.
        3. 복지부 연계된건은 삭제 불가입니다.
     */
    var sCaseMngSeCd      = app.lookup("dmDetail").getValue("CASE_MNG_SE_CD");
    var sCaseTrprTypeSeCd = app.lookup("dmDetail").getValue("CASE_TRPR_TYPE_SE_CD");
    var retMap = {};
    
    var voDatSet1 = app.lookup("dsCaseMngSeCd");
    var voDatSet2 = app.lookup("dsCaseTrprTypeSeCd");
    
    var sCaseMngSeNm      = '';
    for (var idx=0; idx< voDatSet1.getRowCount(); idx++){
        
        if(sCaseMngSeCd == voDatSet1.getValue(idx, "CMMNS_CD_VALUE")){
            sCaseMngSeNm = voDatSet1.getValue(idx, "CMMNS_CD_VALUE_NM");
            break;
        }
    }
    var sCaseTrprTypeSeNm = '';
    for (var idx=0; idx< voDatSet2.getRowCount(); idx++){
        
        if(sCaseTrprTypeSeCd == voDatSet2.getValue(idx, "CMMNS_CD_VALUE")){
            sCaseTrprTypeSeNm = voDatSet2.getValue(idx, "CMMNS_CD_VALUE_NM");
            break;
        }
    }
    
     retMap = {"CASE_TRPR_TYPE_SE_NM" : sCaseTrprTypeSeNm,
               "CASE_TRPR_TYPE_SE_CD" : sCaseTrprTypeSeCd,
               "CASE_MNG_SE_NM"       : sCaseMngSeNm,
               "CASE_MNG_SE_CD"       : sCaseMngSeCd
              };    

    return retMap;
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick( /* cpr.events.CMouseEvent */ e) {
    
    var btnRestore = e.control;
    
    fn_setDtlCrud("READ");
}

/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick( /* cpr.events.CMouseEvent */ e) {
    
    var btnClose = e.control;
    
    // 2002-06-28 YOO.CHI.HOON 
    // 저장여부 확인 위해 대상자 식별번호 체크 
    var vsTrprInfoNo = app.lookup("dmDetail").getValue("TRPR_INFO_NO"); // 대상자 식별번호
    var dmDetail = app.lookup("dmDetail").getDatas(); // dataMap json 으로 호출화면 return
    
    var psMsgId = "대상자 정보가 등록 되지 않았습니다.";
    var psaArgs = null;
    var psTitle = "대상자 등록";

    if (vsTrprInfoNo != null && vsTrprInfoNo != "null" && vsTrprInfoNo != "") {
        
        app.close(dmDetail);
    } else {
        util.Msg.alert(app, psMsgId, psaArgs, function(e) {
            
            app.close();
        }, psTitle);
    }
}


/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onRdb_CASE_TRPR_APLY_YNItemClick(e) {
    var rdb_CASE_TRPR_APLY_YN = e.control;
    
    // 2022-06-20 YOO.CHI.HOON
    var vsCaseTrprAplyYn = rdb_CASE_TRPR_APLY_YN.value; // 사례대상자 신청여부 Y, N 
    var cmbCaseTrprNoapCsSeCd = app.lookup("cmb_CASE_TRPR_NOAP_CS_SE_CD"); // 사례대상자 미신청 사유구분 ( 신청여부 N(아니오)일경우만 선택 )
    
    isCaseMngSeCdYn(vsCaseTrprAplyYn);       
    
//    switch (vsCaseTrprAplyYn) {
//        
//        case 'Y':
//            util.Control.reset(app, "cmb_CASE_TRPR_NOAP_CS_SE_CD");
//            util.Control.setEnable(app, false, "cmb_CASE_TRPR_NOAP_CS_SE_CD");
//            app.lookup("dmDetail").setValue("CASE_MNG_SE_CD", "02"); // 사례관리구분코드
//            
//            // 2022-10-07 YOO.CHI.HOON 복지부서비스의뢰접수로 인하여 추가
//            var vcGrpFomLot = app.lookup("grpCaseInfo2").getLayout();
//            app.lookup("dmDetail").setValue("CASE_TRPR_UNSL_CS_CN", "");
//            vcGrpFomLot.setRowVisible(2, false);
//            
//            break;
//        case 'N':
//            util.Control.reset(app, "cmb_CASE_TRPR_NOAP_CS_SE_CD");
//            util.Control.setEnable(app, true, "cmb_CASE_TRPR_NOAP_CS_SE_CD");
//            app.lookup("dmDetail").setValue("CASE_MNG_SE_CD", "01"); // 사례관리구분코드
//            
//            break;
//    }
//    app.lookup("grpData").redraw();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_CASE_TRPR_NOAP_CS_SE_CDSelectionChange(e) {
    var cmb_CASE_TRPR_NOAP_CS_SE_CD = e.control;
    // 2022-10-06 YOO.CHI.HOON 복지부서비스의뢰접수로 인하여 추가됨 (의뢰접수를 반려할경우 대상자 정보 수정시 필요)
    
    var newVal = cmb_CASE_TRPR_NOAP_CS_SE_CD.value;
    
//    var vcGrpFomLot = app.lookup("grpCaseInfo2").getLayout();
//    if (newVal == "99") {
//        vcGrpFomLot.setRowVisible(2, true);
//        util.Control.setFocus(app, "ipb_CASE_TRPR_UNSL_CS_CN");
//    } else {
//        app.lookup("dmDetail").setValue("CASE_TRPR_UNSL_CS_CN", "");
//        vcGrpFomLot.setRowVisible(2, false);
//    }
    
     isCaseTrprNoapCsSeCdEtc(newVal);    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_SNS_SE_CDSelectionChange(e) {
    var cmb_SNS_SE_CD = e.control;
    
    if (!ValueUtil.isNull(cmb_SNS_SE_CD.value)) {
        util.Control.setFocus(app, "ipb_MSNGR_ID");
        util.Control.setReadOnly(app, false, "ipb_MSNGR_ID");
    } else {
        util.Control.reset(app, "ipb_MSNGR_ID");
        util.Control.setReadOnly(app, true, "ipb_MSNGR_ID");
    }
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_RCPT_PIC_NMClick(e) {
    var sipb_RCPT_PIC_NM = e.control;
    
    var appid = "app/itgcms/syscmmn/popup/WorkerSingle";
    var headerTitle = "담당자 검색";
    var width = 940;
    var height = 760;
    
    var vsFlnm = app.lookup("dmDetail").getValue("RCPT_PIC_NM"); // 접수담당자명
    var vsInstNm = app.lookup("dmDetail").getValue("RCPT_INST_NM"); // 접수기관명
    
    var voInitValue = {
        "FLNM": vsFlnm,
        "INST_NM": vsInstNm
    };
    var initValue = {
        "LINK_UNT_TASKWK_SE_CD": untTaskwk
    };
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            app.lookup("dmDetail").setValue("RCPT_PIC_NM", voReturnVal.getValue("FLNM")); // 담당자명
            app.lookup("dmDetail").setValue("RCPT_INST_NM", voReturnVal.getValue("INST_NM")); // 담당기관명
            
            util.Control.redraw(app, "grpData");
        }
    }, initValue);
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_RCPT_PIC_NMClear(e) {
    var sipb_RCPT_PIC_NM = e.control;
    
    app.lookup("dmDetail").setValue("RCPT_PIC_NM", ""); // 담당자명
    app.lookup("dmDetail").setValue("RCPT_INST_NM", ""); // 담당기관명
    
    util.Control.redraw(app, "grpData");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_FAM_SHAPE_SE_CDSelectionChange(e) {
    var cmb_FAM_SHAPE_SE_CD = e.control;
    
    formRowVisible_fn("grpFAM_SHAPE_SE_CD", "cmb_FAM_SHAPE_SE_CD", "ipb_FAM_SHAPE_ETC_CN");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_RESIDE_SHAPE_SE_CDSelectionChange(e) {
    var cmb_RESIDE_SHAPE_SE_CD = e.control;
    
    formRowVisible_fn("grpRESIDE_SHAPE_SE_CD", "cmb_RESIDE_SHAPE_SE_CD", "ipb_RESIDE_SHAPE_SE_CD");
}

/*
 * 체크 박스에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onCbx_INDV_IDNTFC_INFO_UNIPT_CS_CNClick(e) {
    var cbx_INDV_IDNTFC_INFO_UNIPT_CS_CN = e.control;
    
    // 2022-07-19 YOO.CHI.HOON 연락처 정보 미확인 체크 유무
    var vsIndvIdntfcInfoUniptCsCn = app.lookup("cbx_INDV_IDNTFC_INFO_UNIPT_CS_CN");
    
    // 체크박스 선택
    if (!vsIndvIdntfcInfoUniptCsCn.checked || vsIndvIdntfcInfoUniptCsCn.value == "N") {
        
        arrCttpcInfoCotrolId.forEach(function(controlId, idx) {
            util.Control.setEnable(app, false, controlId);
        });
        
        arrCttpcInfoBindMapId.forEach(function(each) {
            app.lookup("dmDetail").setValue(each, "");
        });
        
        util.Control.setEnable(app, true, "ipb_INDV_IDNTFC_INFO_UNIPT_CS_CN");
        util.Control.reset(app, "ipb_INDV_IDNTFC_INFO_UNIPT_CS_CN");
        util.Control.setFocus(app, "ipb_INDV_IDNTFC_INFO_UNIPT_CS_CN");
        
        // 연락처 정보 입력여부 체크
        app.lookup("dmDetail").setValue("CTTPC_CHK", "Y");
        
        // 체크박스 해제
    } else {
        arrCttpcInfoCotrolId.forEach(function(controlId, idx) {
            util.Control.setEnable(app, true, controlId);
        });
        util.Control.setEnable(app, false, "ipb_INDV_IDNTFC_INFO_UNIPT_CS_CN");
        util.Control.reset(app, "ipb_INDV_IDNTFC_INFO_UNIPT_CS_CN");
        
        // 연락처 정보 입력여부 체크
        app.lookup("dmDetail").setValue("CTTPC_CHK", "Y");
    }
    
    app.lookup("grpCttpcInfo2").redraw();
}


/*
 * "가족구성정보" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn9Click(e) {
    var btn9 = e.control;
    
    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_008", "원스크린 가족정보", 1200, 760, function() {
        
    });
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb2Keyup2(e) {
    var ipb2 = e.control;
    
    if (ipb2.displayText != null && ipb2.displayText.trim() != "") {
        ipb2.value = util.Validator.phoneFormatter(ipb2.displayText, 1);
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_ACBG_SE_CDSelectionChange(e) {
    var cmb_ACBG_SE_CD = e.control;
    
    var grdList = app.lookup("grdAcbgStts");
    var rowIndex = grdList.getSelectedRowIndex();
    
    var voDGrade = app.lookup("dsGrade");
    
    var cmbLv1 = app.lookup("cmb_ACBG_SE_CD");          /* 학력구분*/
    var cmbLv2 = app.lookup("cmb_GRADE_SE_CD");         /* 학년구분*/ 
    var cmbLv3 = app.lookup("cmb_GRDTN_STTS_SE_CD");    /* 재학구분*/
    
    grdList.setCellValue(rowIndex, "GRDTN_STTS_SE_CD", ""); /* 재학구분*/
    grdList.setCellValue(rowIndex, "GRADE_SE_CD", "");      /* 학년구분*/ 
    
    var cmbLv1Val = cmbLv1.value;
    switch (cmbLv1Val) {
        
        case "01":
            /* 미취학*/
        case "91":
            /* 무학*/
        case "92":
            /* 무응답*/
            grdList.setCellValue(rowIndex, "GRDTN_STTS_SE_CD", "99");   /* 해당없음*/
            grdList.setCellValue(rowIndex, "GRADE_SE_CD", "");
            break;
        case "02":
            /* 초등학교*/
            cmbLv2.filterExp = "value == '' || value < 7";
            break;
        case "03":
            /* 중학교*/
        case "04":
            /* 고등학교*/
            cmbLv2.filterExp = "value == '' || value < 4";
            break;
        case "05":
            /* 대학교*/
            cmbLv2.filterExp = "value == '' || value < 5";
            break;
        case "06":
            /* 대학*/
        case "07":
            /* 전문대*/
            cmbLv2.filterExp = "value == '' || value < 3";
            break;
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_GRDTN_STTS_SE_CDSelectionChange(e) {
    var cmb_GRDTN_STTS_SE_CD = e.control;
    
    var grdList = app.lookup("grdAcbgStts");
    var rowIndex = grdList.getSelectedRowIndex();
    
    var voDGrade = app.lookup("dsGrade");
    
    var voDGrade = app.lookup("dsGrade");
    
    var cmbLv1 = app.lookup("cmb_ACBG_SE_CD");
    var cmbLv2 = app.lookup("cmb_GRADE_SE_CD");
    var cmbLv3 = app.lookup("cmb_GRDTN_STTS_SE_CD");
    
    var cmbLv1Val = cmbLv1.value;
    var cmbLv2Val = cmbLv2.value;
    var cmbLv3Val = cmbLv3.value;
    
    if ("99" == cmbLv3Val) {
        grdList.setCellValue(rowIndex, "ACBG_SE_CD", "01");
        grdList.setCellValue(rowIndex, "GRADE_SE_CD", "");
        return false;
    }
    
    // 학력구분 
    if (ValueUtil.isNull(cmbLv1Val)) {
        var psTitle = "재학구분";
        var psMsgId = "학력구분을 선택 후 재학구분을 선택바랍니다.";
        util.Msg.alert(app, psMsgId, null, function() {
            grdList.setCellValue(rowIndex, "GRDTN_STTS_SE_CD", "");
            grdList.focusCell(rowIndex, "ACBG_SE_CD");
        }, psTitle);
    }
//    else if (ValueUtil.isNull(cmbLv3Val)) {
//        var psTitle = "학년구분";
//        var psMsgId = "학년구분을 선택 후 재학구분을 선택바랍니다.";
//        util.Msg.alert(app, psMsgId, null, function() {
//            grdList.setCellValue(rowIndex, "cmb_GRADE_SE_CD", "");
//            grdList.focusCell(rowIndex, "GRDTN_STTS_SE_CD");
//            grdList.setCellValue(rowIndex, "GRADE_SE_CD", "");
//        }, psTitle);
//    }
    
    switch (cmbLv3Val) {
        case "03":
            /* 졸업*/
        case "05":
            /* 수료*/
        case "99":
            /* 해당없음*/
            grdList.setCellValue(rowIndex, "GRADE_SE_CD", "");
            break;
        case "01":
            /* 재학*/
        case "02":
            /* 중퇴*/
        case "04":
            /* 휴학*/
            break;
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_GRADE_SE_CDSelectionChange(e) {
    var cmb_GRADE_SE_CD = e.control;
    
    var grdList = app.lookup("grdAcbgStts");
    var rowIndex = grdList.getSelectedRowIndex();
    
    var voDGrade = app.lookup("dsGrade");
    
    var cmbLv1 = app.lookup("cmb_ACBG_SE_CD");
    var cmbLv2 = app.lookup("cmb_GRDTN_STTS_SE_CD");
    var cmbLv3 = app.lookup("cmb_GRADE_SE_CD");
    
    var cmbLv1Val = cmbLv1.value;
    var cmbLv2Val = cmbLv2.value;
    
    // 학력구분 
    if (ValueUtil.isNull(cmbLv1Val)) {
        var psTitle = "학년구분";
        var psMsgId = "학력구분 선택후 학년을 선택바랍니다..";
        util.Msg.alert(app, psMsgId, null, function() {
            grdList.setCellValue(rowIndex, "GRDTN_STTS_SE_CD", "");
            grdList.focusCell(rowIndex, "ACBG_SE_CD");
            grdList.setCellValue(rowIndex, "GRADE_SE_CD", "");
        }, psTitle);
    } 
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid10Insert(e) {
    var comBtnGrid10 = e.control;
    
    var gridId = comBtnGrid10.grid.id;
    
    gridRowColumnValChange(gridId, "OUTC_SE_CD", "1");
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid13Insert(e) {
    var comBtnGrid13 = e.control;
    
    var gridId = comBtnGrid13.grid.id;
    
    //    gridRowColumnValChange(gridId, "OUTC_SE_CD", "1");     
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid17Insert(e) {
    var comBtnGrid17 = e.control;
    
    var gridId = comBtnGrid17.grid.id;
    
    gridRowColumnValChange(gridId, "OUTC_SE_CD", "1");
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid18Insert(e) {
    var comBtnGrid18 = e.control;
    
    var gridId = comBtnGrid18.grid.id;
    
    gridRowColumnValChange(gridId, "OUTC_SE_CD", "1");
}

/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 삭제 클릭 이벤트
 */
function onComBtnGrid9Delete(e) {
    var comBtnGrid9 = e.control;
    
    deleteGridRowAlert("grdFamInfo");
}

/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 삭제 클릭 이벤트
 */
function onComBtnGrid10Delete(e) {
    var comBtnGrid10 = e.control;
    
    deleteGridRowAlert("grdAcbgStts");
}

/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 삭제 클릭 이벤트
 */
function onComBtnGrid13Delete(e) {
    var comBtnGrid13 = e.control;
    
    deleteGridRowAlert("grdSchulwDscntc");
}

/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 삭제 클릭 이벤트
 */
function onComBtnGrid17Delete(e) {
    var comBtnGrid17 = e.control;
    
    deleteGridRowAlert("grdEmpymnInfo");
}

/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 삭제 클릭 이벤트
 */
function onComBtnGrid18Delete(e) {
    var comBtnGrid18 = e.control;
    
    deleteGridRowAlert("grdQlfcInfo");
}

/*
 * "개인식별" 버튼(btnIndvIdntfcReg2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnIndvIdntfcReg2Click(e) {
    var btnIndvIdntfcReg2 = e.control;
    
    var appid = "app/itgcm/bizcmmns/popup/idntfcTrprPop";
    var headerTitle = "개인식별등록";
    var width = 1260; //1560
    var height = 500;
    
    var vsTrprNm = app.lookup("dmDetail").getValue("TRPR_NM"); // 대상자명
    var vsTrprBrthYmd = app.lookup("dmDetail").getValue("TRPR_BRTH_YMD"); // 대상자생년월일
    var vsSxdcSeCd = app.lookup("dmDetail").getValue("SXDC_SE_CD"); // 성별
    var vsTrprTelno = app.lookup("dmDetail").getValue("TRPR_TELNO").toString().split("-").join(""); // 대상자전화번호
    var vsMblTelno = app.lookup("dmDetail").getValue("MBL_TELNO").toString().split("-").join(""); // 휴대전화번호
    var vsEmlAddr = app.lookup("dmDetail").getValue("EML_ADDR"); // 이메일주소
    var vsSnsSeCd = app.lookup("dmDetail").getValue("SNS_SE_CD"); // SNS구분코드
    var vsMsngrId = app.lookup("dmDetail").getValue("MSNGR_ID"); // 메신저아이디
    
    var voInitValue = {
        "TRPR_NM": vsTrprNm,
        "TRPR_BRTH_YMD": vsTrprBrthYmd,
        "SXDC_SE_CD": vsSxdcSeCd,
        "TRPR_TELNO": vsTrprTelno,
        "MBL_TELNO": vsMblTelno,
        "EML_ADDR": vsEmlAddr,
        "SNS_SE_CD": vsSnsSeCd,
        "MSNGR_ID": vsMsngrId
    };
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            
            app.lookup("dmDetail").setValue("INDV_IDNTFC_NO", voReturnVal["INDV_IDNTFC_NO"]);
            
            util.Control.redraw(app, "grpData");
        }
    }, voInitValue);
}

/*
 * "첨부파일" 버튼(btnAtfino)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAtfinoClick(e) {
    var btnAtfino = e.control;
    
    // 2022-09-16 YOO.CHI.HOON 
    var pnRowIndex = util.Grid.getIndex(app, "grdEmpymnInfo");
    var sAtfiNo = util.Grid.getCellValue(app, "grdEmpymnInfo", "ATFINO", pnRowIndex)
    
    var initValue = {
        "atfino": sAtfiNo
    };
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/FileSinglePopup", "파일 팝업", 440, 240, function(e) {
        
        var dialog = e.control;
        if (dialog.returnValue != null) {
            
            var voReturnVal = dialog.returnValue;
            var vcAtfiNo = util.Grid.setCellValue(app, "grdEmpymnInfo", "ATFINO", voReturnVal["atfino"], pnRowIndex);
        }
    }, initValue);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput_SGG_CDSearch(e) {
    var comSearchInput_SGG_CD = e.control;
    
    var detailUrl = "app/itgcm/bizcmmns/popup/sggInqPop";
    var detailTitle = "학교소재지 조회";
    
    var voInitValue = {}
    
    util.Dialog.open(app, detailUrl, detailTitle, 940, 560, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        if (!ValueUtil.isNull(voReturnVal)) {
            
            var dsAcbgStts = app.lookup("dsAcbgStts");
            var selectIdx = util.Grid.getIndex(app, "grdAcbgStts");
            
            dsAcbgStts.setValue(selectIdx, "SGG_CD", voReturnVal["SGG_CD"]); // 활동대상지역시군구코드
            dsAcbgStts.setValue(selectIdx, "SGG_NM", voReturnVal["CTPV_NM"] + " " + voReturnVal["SGG_NM"]);
            
            util.Control.redraw(app, "grdAcbgStts");
        }
    }, voInitValue);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_DSCNTC_CS_LCLAS_SE_CDSelectionChange(e) {
    var cmb_DSCNTC_CS_LCLAS_SE_CD = e.control;
    
    var vcLv1Cmb = app.lookup("cmb_DSCNTC_CS_LCLAS_SE_CD");
    var vcLv2Cmb = app.lookup("cmb_DSCNTC_CS_SCLAS_SE_CD");
    
    var pnRowIndex = util.Grid.getIndex(app, "grdSchulwDscntc");
    var vcLv1CmbVal = util.Grid.getCellValue(app, "grdSchulwDscntc", "cmb_DSCNTC_CS_LCLAS_SE_CD", pnRowIndex);
    
    if (vcLv1Cmb.value == '99' || vcLv1Cmb.value == '01') {
        util.Grid.setCellValue(app, "grdSchulwDscntc", "DSCNTC_CS_SCLAS_SE_CD", "", pnRowIndex);
        util.Grid.setFocusColumn(app, "grdSchulwDscntc", "RM_CN", pnRowIndex);
    } else {
        util.Grid.setFocusColumn(app, "grdSchulwDscntc", "DSCNTC_CS_SCLAS_SE_CD", pnRowIndex);
    }
    vcLv2Cmb.putValue("");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_ACBG_SE_CD1SelectionChange(e) {
    var cmb_ACBG_SE_CD1 = e.control;
    
    var grdList = app.lookup("grdSchulwDscntc");
    var rowIndex = grdList.getSelectedRowIndex();
    
    var voDGrade = app.lookup("dsGrade");
    
    var cmbLv1 = app.lookup("cmb_ACBG_SE_CD1");
    var cmbLv3 = app.lookup("cmb_GRADE_SE_CD1");
    
    grdList.setCellValue(rowIndex, "GRADE_SE_CD", "");
    
    var cmbLv1Val = cmbLv1.value;
    switch (cmbLv1Val) {
        
        case "01":
            /* 초등학교*/
            cmbLv3.filterExp = "value == '' || value < 7 || value == 91";
            break;
        case "02":
            /* 중학교*/
            cmbLv3.filterExp = "value == '' || value < 4 || value == 91";
            break;
        case "03":
            /* 고등학교*/
            cmbLv3.filterExp = "value == '' || value < 4 || value == 91";
            break;
        default :
            break;
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_GRADE_SE_CD1SelectionChange(e) {
    var cmb_GRADE_SE_CD1 = e.control;
    
    var grdList = app.lookup("grdSchulwDscntc");
    var rowIndex = grdList.getSelectedRowIndex();
    
    var voDGrade = app.lookup("dsGrade");
    
    var cmbLv1 = app.lookup("cmb_ACBG_SE_CD1");
    var cmbLv3 = app.lookup("cmb_GRADE_SE_CD1");
    
    var cmbLv1Val = cmbLv1.value;
    
    // 학력구분 
    if (ValueUtil.isNull(cmbLv1Val)) {
        var psTitle = "학년구분";
        var psMsgId = "학력구분을 선택후 학년을 선택바랍니다..";
        util.Msg.alert(app, psMsgId, null, function() {
            grdList.focusCell(rowIndex, "ACBG_SE_CD");
            grdList.setCellValue(rowIndex, "GRADE_SE_CD", "");
        }, psTitle);
    }
}

/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb_TRPR_NMBlur(e) {
    var ipb_TRPR_NM = e.control;
    
    // 2022-09-27 YOO.CHI.HOON 단위테스트 점검사항 추가 공백제거
    var vsTrprNm = app.lookup("dmDetail").getValue("TRPR_NM");
    var sTrprNm = vsTrprNm.toString().replace(/ /g, ""); // 공백제거 
    
    app.lookup("dmDetail").setValue("TRPR_NM", sTrprNm);
    util.Control.redraw(app, "ipb_TRPR_NM");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput_SGG_CD1Search(e) {
    var comSearchInput_SGG_CD1 = e.control;
    
    var detailUrl = "app/itgcm/bizcmmns/popup/sggInqPop";
    var detailTitle = "직장소재지 조회";
    
    var voInitValue = {}
    
    util.Dialog.open(app, detailUrl, detailTitle, 940, 560, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        if (!ValueUtil.isNull(voReturnVal)) {
            
            var dsEmpymnInfo = app.lookup("dsEmpymnInfo");
            var selectIdx = util.Grid.getIndex(app, "grdEmpymnInfo");
            
            dsEmpymnInfo.setValue(selectIdx, "SGG_CD", voReturnVal["SGG_CD"]); // 활동대상지역시군구코드
            dsEmpymnInfo.setValue(selectIdx, "SGG_NM", voReturnVal["CTPV_NM"] + " " + voReturnVal["SGG_NM"]);
            
            util.Control.redraw(app, "dsEmpymnInfo");
        }
    }, voInitValue);
}

/*
 * "발굴대상자사진" 버튼(btn_TRPR_PHOTO_ATFINO)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn_TRPR_PHOTO_ATFINOClick(e) {
    var btn_TRPR_PHOTO_ATFINO = e.control;
    
    var detailUrl = "app/itgcm/bizcmmns/popup/trprPhotoRegPop";
    var detailTitle = "발굴대상자 사진";
    
    switch (msCrudType) {
        case "READ":
        case "READ_ONLY":
            sPrcsSe = "READ";
            sAtfino = trprPhtoAtfion;
            break;
        case "CREATE":
        case "UPDATE":
            sPrcsSe = "WRITE";
            sAtfino = trprPhtoAtfion;
            break;
        default:
            sPrcsSe = "READ";
            break;
    }
    
    var initValue = {
        ATFINO: sAtfino, // 파일첨부번호   
        PRCS_SE: sPrcsSe // 처리구분(READ:사진만 확인가능, WRITE:사진등록 가능)
    };
    
    util.Dialog.open(app, detailUrl, detailTitle, 300, 300, function(e) {
        
        var dialog = e.control;
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            if (msCrudType == "CREATE" || msCrudType == "UPDATE") {
                
                var sPhotoAtfino = returnValue["atfino"]; // 저장사진 첨부파일번호
                if (trprPhtoAtfion != sPhotoAtfino) {
                    app.lookup("dmDetail").setValue("TRPR_PHOTO_ATFINO", sPhotoAtfino);
                }
            }
        }
    }, initValue);
}

/*
 * 마스크 에디터에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onMse_DGRI_ACQS_ERA_YMBlur(e) {
    var mse_DGRI_ACQS_ERA_YM = e.control;
    
    var fieldLbl = mse_DGRI_ACQS_ERA_YM.fieldLabel;
    var sMaskVal = mse_DGRI_ACQS_ERA_YM.value.toString();
    var sYear = sMaskVal.substr(0, 2);
    var sMoth = sMaskVal.substr(4, 2);
    
    if (sMaskVal != "") {
        if (sYear != "19" && sYear != "20") {
            util.Msg.alert(app, (fieldLbl + " 입력연도를 확인 바랍니다."), null, function() {}, fieldLbl);
        }
        
        var iMoth = Number(sMoth);
        if (iMoth <= 0 || iMoth >= 13) {
            util.Msg.alert(app, (fieldLbl + " 입력 월을 확인 바랍니다."), null, function() {
                
            }, fieldLbl);
        }
    }
}


/*
 * 데이트 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onDti_FAM_TRPR_BRTH_YMDClick(e) {
    var dti_FAM_TRPR_BRTH_YMD = e.control;
    
    // 2022-10-27 YOO.CHI.HOON 감리조치사항_02
    var sFamTrprBrthYmd = dti_FAM_TRPR_BRTH_YMD.value;
    
    var inertRowsIdx = app.lookup("dsFamInfo").getRowStatedIndices(cpr.data.tabledata.RowState.INSERTED);
    if (inertRowsIdx.length > 0) {
        for (var idx = 0; idx < inertRowsIdx.length; idx++) {
            
            var sfamBrthYmd = app.lookup("dsFamInfo").getValue(inertRowsIdx[idx], "FAM_TRPR_BRTH_YMD");
            if (!ValueUtil.isNull(sfamBrthYmd)) {
                var age = ageChk_fn(sfamBrthYmd);
                
                app.lookup("dsFamInfo").setValue(inertRowsIdx[idx], "FAM_TRPR_AGE", ("만 " + age + " 세"));
            } else {
                app.lookup("dsFamInfo").setValue(inertRowsIdx[idx], "FAM_TRPR_AGE", null);
            }
        }
    }
    app.lookup("grdFamInfo").redraw();
}

/*
 * 데이트 인풋에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onDti_FAM_TRPR_BRTH_YMDBlur(e) {
    var dti_FAM_TRPR_BRTH_YMD = e.control;
    
    // 2022-10-27 YOO.CHI.HOON 감리조치사항_02
    var sFamTrprBrthYmd = dti_FAM_TRPR_BRTH_YMD.value;
    
    var inertRowsIdx = app.lookup("dsFamInfo").getRowStatedIndices(cpr.data.tabledata.RowState.INSERTED);
    if (inertRowsIdx.length > 0) {
        for (var idx = 0; idx < inertRowsIdx.length; idx++) {
            
            var sfamBrthYmd = app.lookup("dsFamInfo").getValue(inertRowsIdx[idx], "FAM_TRPR_BRTH_YMD");
            if (!ValueUtil.isNull(sfamBrthYmd)) {
                var age = ageChk_fn(sfamBrthYmd);
                
                app.lookup("dsFamInfo").setValue(inertRowsIdx[idx], "FAM_TRPR_AGE", ("만 " + age + " 세"));
            } else {
                app.lookup("dsFamInfo").setValue(inertRowsIdx[idx], "FAM_TRPR_AGE", null);
            }
        }
    }
    app.lookup("grdFamInfo").redraw();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_DSQLFC_CS_SE_CDSelectionChange(e) {
    var cmb_DSQLFC_CS_SE_CD = e.control;
    
    var grdList = app.lookup("grdIntrvwSrng");
    var rowIndex = grdList.getSelectedRowIndex();
    
    if (cmb_DSQLFC_CS_SE_CD == "99") {
        grdList.focusCell(rowIndex, "DSQLFC_CS_ETC_CN");
    } else if (cmb_DSQLFC_CS_SE_CD != "99") {
        grdList.setCellValue(rowIndex, 6, "");
    }
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid3Insert(e) {
    var comBtnGrid3 = e.control;
    
    var gridId = comBtnGrid3.grid;
    
    gridRowColumnValChange(gridId, "OUTC_SE_CD", "1");
}

/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 삭제 클릭 이벤트
 */
function onComBtnGrid3Delete(e) {
    var comBtnGrid3 = e.control;
    
    deleteGridRowAlert("grdQlfcInfo");
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_RCPT_RQST_COURS_SE_NMClick2(e) {
    var sipb_RCPT_RQST_COURS_SE_NM = e.control;
    
    var detailUrl = "app/itgcm/bizcmmns/popup/rqstCoursPop";
    var detailTitle = "의뢰경로 조회";
    
    var voInitValue = {};
    
    util.Dialog.open(app, detailUrl, detailTitle, 1400, 760, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            
            var grpLot = app.lookup("grpRCPT_RQST_COURS_SE_CD").getLayout();
            
            if ("99" == voReturnVal["RCPT_RQST_COURS_LCLAS_SE_CD"]) {
//                app.lookup("dmDetail").setValue("RCPT_RQST_COURS_SE_CD", '99999999'); // 접수의뢰경로구분코드
                app.lookup("dmDetail").setValue("RCPT_RQST_COURS_SE_CD", voReturnVal["RCPT_RQST_COURS_LCLAS_SE_CD"]); // 접수의뢰경로구분코드
                app.lookup("dmDetail").setValue("RCPT_RQST_COURS_SE_NM", voReturnVal["RCPT_RQST_COURS_LCLAS_SE_NM"]); // 접수의뢰경로구분명
                
                grpLot.setColumnVisible(1, true);
                app.lookup("ipb_RCPT_RQST_COURS_ETC_CN").value = null;
                app.lookup("ipb_RCPT_RQST_COURS_ETC_CN").userAttr('required', "Y");         
                
                util.Control.setFocus(app, "ipb_RCPT_RQST_COURS_ETC_CN");                       
                
            } else {
                app.lookup("dmDetail").setValue("RCPT_RQST_COURS_SE_CD", voReturnVal["RCPT_RQST_COURS_SE_CD"]); // 접수의뢰경로구분코드
                app.lookup("dmDetail").setValue("RCPT_RQST_COURS_SE_NM", voReturnVal["RCPT_RQST_COURS_SE_NM"]); // 접수의뢰경로구분명
                
                grpLot.setColumnVisible(1, false);
                app.lookup("ipb_RCPT_RQST_COURS_ETC_CN").value = null;
                app.lookup("ipb_RCPT_RQST_COURS_ETC_CN").userAttr('required', "N");                
            }
        }
        app.lookup("grpPrvcSub").redraw();
        
    }, voInitValue);
    
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_RCPT_RQST_COURS_SE_NMClear(e){
    var sipb_RCPT_RQST_COURS_SE_NM = e.control;
    
    app.lookup("dmDetail").setValue("RCPT_RQST_COURS_SE_CD", null);
    app.lookup("dmDetail").setValue("RCPT_RQST_COURS_SE_NM", null);
    
    var grpLot = app.lookup("grpRCPT_RQST_COURS_SE_CD").getLayout();
    grpLot.setColumnVisible(1, false);
    app.lookup("ipb_RCPT_RQST_COURS_ETC_CN").value = null;
    app.lookup("ipb_RCPT_RQST_COURS_ETC_CN").userAttr('required', "N");     
    
    app.lookup("grpPrvcSub").redraw();    
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_TRPR_REL_SE_CDSelectionChange(e) {
    var cmb_TRPR_REL_SE_CD = e.control;
    
    formRowVisible_fn("grpTRPR_REL_SE_CD", "cmb_TRPR_REL_SE_CD", "ipb_TRPR_REL_SE_CD");
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_CERTI_NMClick(e) {
    var sipb_CERTI_NM = e.control;
    
    var val = "";
    var vnRowIdx = util.Grid.getIndex(app, "grdQlfcInfo");
    var sOutcCnMlsfcSeCd = util.Grid.getCellValue(app, "grdQlfcInfo", "OUTC_CN_MLSFC_SE_CD", vnRowIdx);
    
    if (ValueUtil.isNull(sOutcCnMlsfcSeCd) || sOutcCnMlsfcSeCd == "none") {
        
        var psTitle = "자격정보";
        var psMsgId = "자격증분류를 선택후 자격증을 바랍니다.";
        util.Msg.alert(app, psMsgId, null, function() {
            
        }, psTitle);
        
        return false;
    }
    
    val = sOutcCnMlsfcSeCd;
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/CertiSingle", "자격증 검색 팝업", 940, 760, function(e) {
        
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        if (returnValue != null) {
            util.Grid.setCellValue(app, "grdQlfcInfo", "PBLCN_INST_NM", returnValue.ENFC_INST_NM, vnRowIdx); //주요시행기관명
            util.Grid.setCellValue(app, "grdQlfcInfo", "CERTI_NM", returnValue.CERTI_NM, vnRowIdx); //자격증명
            util.Grid.setCellValue(app, "grdQlfcInfo", "CERTI_LIST_SE_CD", returnValue.CERTI_CD, vnRowIdx); //자격증목록구분코드
            
            app.lookup("grdQlfcInfo").redraw();
        }
    }, {
        "outcCnMlsfcSeCd": val
    });
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_CERTI_NMClear(e) {
    var sipb_CERTI_NM = e.control;
    
    var vnRowIdx = util.Grid.getIndex(app, "grdQlfcInfo");
    var sOutcCnMlsfcSeCd = util.Grid.getCellValue(app, "grdQlfcInfo", "OUTC_CN_MLSFC_SE_CD", vnRowIdx);
    
    util.Grid.setCellValue(app, "grdQlfcInfo", "PBLCN_INST_NM", null, vnRowIdx); //주요시행기관명
    util.Grid.setCellValue(app, "grdQlfcInfo", "CERTI_NM", null, vnRowIdx); //자격증명
    util.Grid.setCellValue(app, "grdQlfcInfo", "CERTI_LIST_SE_CD", null, vnRowIdx); //자격증목록구분코드      
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_OUTC_CN_MLSFC_SE_CDSelectionChange(e) {
    var cmb_OUTC_CN_MLSFC_SE_CD = e.control;
    
    var vcInputLv1 = app.lookup("sipb_CERTI_NM"); /* 자격증명*/
    var vcInputLv2 = app.lookup("ipb_CERTI_LIST_SE_CD"); /* 자격증목록구분코드*/
    var vcInputLv3 = app.lookup("ipb_PBLCN_INST_NM"); /* 발행기관명*/
    
    var vcCmbLv1 = app.lookup("cmb_CERTI_SE_CD"); /* 등급1*/
    var vcCmbLv2 = app.lookup("cmb_QLFC_GRAD_SE_CD"); /* 등급2*/
    var vcCmbLv3 = app.lookup("ipb_QLFC_GRAD_SE_NM"); /* 등급3*/
    
    vcInputLv1.putValue("");
    vcInputLv2.putValue("");
    vcInputLv3.putValue("");
    
    vcCmbLv1.putValue("");
    vcCmbLv2.putValue("");
    vcCmbLv3.putValue("");
    
    app.lookup("grdQlfcInfo").redraw();
}

/*
 * 마스크 에디터에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onMse_RRNOBlur(e) {
    var mse_RRNO = e.control;
    
    if (!ValueUtil.isNull(mse_RRNO.value)) {
        if (util.Validator.isSSN(mse_RRNO.value)) {
            
            var brith = rrnoBrdtChk(mse_RRNO.value);
            
            app.lookup("cmnBirthDay").birthDate = brith;
            
        } else {
            util.Msg.alert(app, "주민번호 형식이 일치하지 않습니다.", null, function() {}, "대상자 주민번호");
        }
    }
}

/*
 * 데이트 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onDti_GRDTN_YMDClick(e) {
    var dti_GRDTN_YMD = e.control;
    
    var pnRowIndex = util.Grid.getIndex(app, "grdAcbgStts");
    
    if (!!dti_GRDTN_YMD.value) {
        
        util.Grid.setCellValue(app, "grdAcbgStts", "DGRI_ACQS_ERA_YM", (dti_GRDTN_YMD.value.substring(0, 6), pnRowIndex));
        
    } else {
        util.Grid.setCellValue(app, "grdAcbgStts", "DGRI_ACQS_ERA_YM", null, pnRowIndex);
    }
}

/*
 * 데이트 인풋에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onDti_GRDTN_YMDBlur(e) {
    var dti_GRDTN_YMD = e.control;
    
    var pnRowIndex = util.Grid.getIndex(app, "grdAcbgStts");
    if (dti_GRDTN_YMD.value != "") {
        util.Grid.setCellValue(app, "grdAcbgStts", "DGRI_ACQS_ERA_YM", (dti_GRDTN_YMD.value.substring(0, 6), pnRowIndex));
    } else {
        util.Grid.setCellValue(app, "grdAcbgStts", "DGRI_ACQS_ERA_YM", null, pnRowIndex);
    }
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb_PRVC_PVSN_AGRE_YNSelectionChange(e) {
    var rdb_PRVC_PVSN_AGRE_YN = e.control;
    
//    var vcRdb = app.lookup("rdb_PRVC_PVSN_AGR_ASETT_SE_CD");
//    var vcDti = app.lookup("dti_PRVC_AGRE_YMD");
//    if ("Y" == rdb_PRVC_PVSN_AGRE_YN.value) {
//        
//        app.lookup("opt_PRTCR_AGRE_YN").style.removeClass("label");
//        app.lookup("opt_PRTCR_AGRE_YN").style.addClass("label require");
//        app.lookup("opt_PRVC_PVSN_AGRE_YMD").style.removeClass("label");
//        app.lookup("opt_PRVC_PVSN_AGRE_YMD").style.addClass("label require");
//        
//        vcRdb.enabled = true;
//        vcDti.enabled = true;
//        
//    } else {
//        
//        app.lookup("opt_PRTCR_AGRE_YN").style.removeClass("label require");
//        app.lookup("opt_PRTCR_AGRE_YN").style.addClass("label");
//        app.lookup("opt_PRVC_PVSN_AGRE_YMD").style.removeClass("label require");
//        app.lookup("opt_PRVC_PVSN_AGRE_YMD").style.addClass("label");
//        
//        vcDti.value = null;
//        vcRdb.value = null;
//        
//        vcRdb.enabled = false;
//        vcDti.enabled = false;
//    }
//    
//    app.lookup("grp16").redraw();
    
    prvcPvsnAgreYnChk(rdb_PRVC_PVSN_AGRE_YN.value);    
}

/** 서비스제공동의여부
 * @param {any} psVal
 */
function prvcPvsnAgreYnChk(puValue){
    
    if(ValueUtil.isNull(puValue)) return false;
    
    var vcRdb = app.lookup("rdb_PRVC_PVSN_AGR_ASETT_SE_CD");
    var vcDti = app.lookup("dti_PRVC_AGRE_YMD");
    if ("Y" == puValue) {
        
        app.lookup("opt_PRTCR_AGRE_YN").style.removeClass("label");
        app.lookup("opt_PRTCR_AGRE_YN").style.addClass("label require");
        app.lookup("opt_PRVC_PVSN_AGRE_YMD").style.removeClass("label");
        app.lookup("opt_PRVC_PVSN_AGRE_YMD").style.addClass("label require");
        
        vcRdb.enabled = true;
        vcDti.enabled = true;
        
    } else {
        
        app.lookup("opt_PRTCR_AGRE_YN").style.removeClass("label require");
        app.lookup("opt_PRTCR_AGRE_YN").style.addClass("label");
        app.lookup("opt_PRVC_PVSN_AGRE_YMD").style.removeClass("label require");
        app.lookup("opt_PRVC_PVSN_AGRE_YMD").style.addClass("label");
        
        vcDti.value = null;
        vcRdb.value = null;
        
        vcRdb.enabled = false;
        vcDti.enabled = false;
    }
    
    app.lookup("grp16").redraw();    
}

/*
 * "미확인" 버튼(btnUncnfr)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUncnfrClick(e) {
    var btnUncnfr = e.control;
    
    // 2022-12-02 YOO.CHI.HOON
    /*
     * 대상자등록화면관련하여 추가 요건사항을 정리해서 드립니다.
    1. 대상자명입력 옆에 "미확인"버튼 추가
    ==> 해당 버튼은 입력상태일때만 표시
    ==> 단위업무구분코드중 주민번호필수가 아닌 단위업무만 표시
    2. "미확인" 버튼 클릭시
    ==> 대상자명 : "미확인", disable 처리
    ==> 생년월일 : "19000101", disable 처리
    ==> 성별 : "미확인", disable 처리
    3. 저장시(insert) - 개인식별번호부여시
    ==> 대상자명이 미확인이고 생년월일이 19000101 시 식별번호로직 skip
    ==> 성별은 추후 바뀔수도 있을것 같으니 두가지만 조건으로 걸어주세요
     */
    
    var voDataMap   = app.lookup("dmDetail");
    var vcGrdFomLot = app.lookup("grpTRPR_NM").getLayout();
    var vcGrdTrpr   = app.lookup("cmnBirthDay");
    var vcRdbSxdc   = app.lookup("rdb_SXDC_SE_CD");
    var vcIpbTrprNm = app.lookup("ipb_TRPR_NM");
    var vcBtn       = app.lookup("btnUncnfr");
    
    var vcCombo1 = app.lookup("cmb_FAM_SHAPE_SE_CD");
    var vcCombo2 = app.lookup("cmb_RESIDE_SHAPE_SE_CD");
    var vcCombo3 = app.lookup("cmb_PBLAST_SE_CD");      
    
    /* 2023-01-16 미확인시 주민번호, 개인식별 null*/
    var vcRrno       = app.lookup("mse_RRNO");
    var vcIndvIdntfc = app.lookup("dti_INDV_IDNTFC_CRTR_YMD");
    
    if (chgCnt == 0) {
        
        vcBtn.value = "미확인취소";
        
        /* 값셋팅*/
        voDataMap.setValue("TRPR_NM", "미확인");
        voDataMap.setValue("TRPR_BRTH_YMD", "19000101");
        voDataMap.setValue("SXDC_SE_CD", "X");
        
        voDataMap.setValue("RRNO", "");
        voDataMap.setValue("INDV_IDNTFC_CRTR_YMD", "");
        
        /* vible 처리*/
        vcIpbTrprNm.enabled = false;
        vcRdbSxdc.enabled = false;
        vcGrdTrpr.enabled = false;
        vcRrno.enabled = false;
        vcIndvIdntfc.enabled = false;
        
        vcCombo1.selectItem(8);
        vcCombo2.selectItem(6);
        vcCombo3.selectItem(4);        
        
//        comboBoxSelect(1);  
        
        /* 버튼전환여부*/
        chgCnt++;
    } else if (chgCnt > 0) {
        
        vcBtn.value = "미확인"
        
        /* 값셋팅*/
        voDataMap.setValue("TRPR_NM", null);
        voDataMap.setValue("TRPR_BRTH_YMD", null);
        voDataMap.setValue("SXDC_SE_CD", null);
        voDataMap.setValue("TRPR_AGE", null);
        
        voDataMap.setValue("RRNO", null);
        voDataMap.setValue("INDV_IDNTFC_CRTR_YMD", null);        
        
        /* vible 처리*/
        vcIpbTrprNm.enabled = true;
        vcRdbSxdc.enabled = true;
        vcGrdTrpr.enabled = true;
        vcRrno.enabled = true;
        vcIndvIdntfc.enabled = true;       
        
        vcCombo1.clearSelection(); 
        vcCombo2.clearSelection(); 
        vcCombo3.clearSelection();         
        
//        comboBoxSelect(2);   
        
        /* 버튼전환여부*/
        chgCnt = 0;
    }
    
    /* 새로고침*/
    app.lookup("grpTrprInfo").redraw();
}


/** 대상자 미확인시 사용자편의 미확인 선택
 * @param {any} cmbVal
 */
function comboBoxSelect (cmbVal){
    
    
    if(ValueUtil.isNull(cmbVal)) return;
    
    var rowData = {"CMMNS_CD_VALUE_NM" : "미확인",   
                   "CMMNS_CD_VALUE"    : null
                };
    
        /* 2023-01-19 YOO.CHI.HOON 미확인수정(여가부승인)*/
        /*
        1. 대상자 미확인 클릭시 가족구성형태, 주거형태, 사회보장 구분이 미확인으로 나오도록 
            ==> 해당건은 관련하여 적용하면 되는지요
            =>박정식 답변 : 네. 그렇게 하시면 되는데요. 처음에 선택할때 그렇게 선택하되 수정이 가능해야합니다. 
            대상자 미확인 경우에도 대부문 필수값이 미확인이 되므로 입력시 편의기능을 해달라고 한 것입니다.
        */ 
    
    if(cmbVal == 1 || cmbVal == '1'){
        
        var voDataSet1 = app.lookup("dsFamShape");  // dsFamShape 가족구성형태
        var voDataSet2 = app.lookup("dsResideShape"); // dsResideShape 주거형태
        var voDataSet3 = app.lookup("dsPblastSeCd"); // dsPblastSeCd 사회보장구분
        
        voDataSet1.insertRowData(0, false, rowData);
        voDataSet2.insertRowData(0, false, rowData);
        voDataSet3.insertRowData(0, false, rowData);
        
        var vcCombo1 = app.lookup("cmb_FAM_SHAPE_SE_CD");
        var vcCombo2 = app.lookup("cmb_RESIDE_SHAPE_SE_CD");
        var vcCombo3 = app.lookup("cmb_PBLAST_SE_CD");   
        
        vcCombo1.selectItem(0);
        vcCombo2.selectItem(0);
        vcCombo3.selectItem(0);        
        
    }else if(cmbVal == 2 || cmbVal == '2'){
        
        var voDataSet1 = app.lookup("dsFamShape");  // dsFamShape 가족구성형태
        var voDataSet2 = app.lookup("dsResideShape"); // dsResideShape 주거형태
        var voDataSet3 = app.lookup("dsPblastSeCd"); // dsPblastSeCd 사회보장구분
        
        voDataSet1.deleteRow(0);
        voDataSet2.deleteRow(0);
        voDataSet3.deleteRow(0);
        
        var vcCombo1 = app.lookup("cmb_FAM_SHAPE_SE_CD");
        var vcCombo2 = app.lookup("cmb_RESIDE_SHAPE_SE_CD");
        var vcCombo3 = app.lookup("cmb_PBLAST_SE_CD");   
        
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_FAM_REL_SE_CDSelectionChange(e) {
    var cmb_FAM_REL_SE_CD = e.control;
    
    var newSel = e.newSelection;
    var newVal = newSel[0].value;
    
    var rowIdx = app.lookup("grdFamInfo").getSelectedRowIndex();
    if (newVal == "99") {
        app.lookup("grdFamInfo").focusCell(rowIdx, "FAM_REL_SE_ETC_CN");
    } else if (newVal != "99") {
        app.lookup("grdFamInfo").setCellValue(rowIdx, "FAM_REL_SE_ETC_CN", null);
    }
    app.lookup("grdFamInfo").redraw();
}

/*
 * 체크 박스에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onCbx_ADDR_COPYClick(e) {
    var cbx_ADDR_COPY = e.control;
    
    /* 2022-12-15 YOO.CHI.HOON 통테3차 현업 추가요청 (보호자 정보입력시 주소정보는 동일한 경우가 많으므로 '상동'과 같은 메뉴 추가)*/
    
    /* 보호자우편번호*/
    /* 보호자우편번호*/
    /* 보호자상세주소*/
    
    var zip = app.lookup("dmDetail").getValue("ZIP");
    var addr = app.lookup("dmDetail").getValue("PST_ADDR");
    var daddr = app.lookup("dmDetail").getValue("DADDR");
    
    //    console.log("[" + "(" + cbx_ADDR_COPY.checked +") " + zip + " " + addr + " " + daddr + "]");
    
    if (!cbx_ADDR_COPY.checked) {
        app.lookup("dmDetail").setValue("PRTCR_ZIP", (zip) == "" ? "" : zip);
        app.lookup("dmDetail").setValue("PRTCR_PST_ADDR", (addr) == "" ? "" : addr);
        app.lookup("dmDetail").setValue("PRTCR_DADDR", (daddr) == "" ? "" : daddr);
    } else {
        app.lookup("dmDetail").setValue("PRTCR_ZIP", null);
        app.lookup("dmDetail").setValue("PRTCR_PST_ADDR", null);
        app.lookup("dmDetail").setValue("PRTCR_DADDR", null);
    }
    
    app.lookup("cmnPrtcrAddrSearch").redraw();
}

/*
 * "개인정보" 버튼(btnPersonalInfo)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnPersonalInfoClick(e){
    var btnPersonalInfo = e.control;
    
    var appid = "app/itgcm/bizcmmns/popup/personalInfoPop";
    var headerTitle = "발굴대상자 개인정보";
    var width = 940;
    var height = 380;
    
    var voInitValue = {
        "INDV_IDNTFC_NO": app.lookup("dmDetail").getValue("INDV_IDNTFC_NO")
    };
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
        }
    }, voInitValue);      
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdPrvcChgHstrCellClick(e){
    var grdPrvcChgHstr = e.control;
    
    var iRowIdx  = e.rowIndex;
    var iCellIdx = e.cellIndex;
    
    if(iCellIdx == 5){
        
        var appid = "app/itgcm/bizcmmns/popup/personalInfoPop";
        var headerTitle = "발굴대상자 개인정보";
        var width = 940;
        var height = 380;

        var voInitValue = {
            "INDV_IDNTFC_NO" : app.lookup("dsPrvcChgHstr").getRowData(iRowIdx).INDV_IDNTFC_NO,
            "DATAA_CHG_SE_CD": app.lookup("dsPrvcChgHstr").getRowData(iRowIdx).DATAA_CHG_SE_CD,
            "MDFCN_DT"       : app.lookup("dsPrvcChgHstr").getRowData(iRowIdx).MDFCN_DT
        };
        
        util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
            
            var dialog = e.control;
            var voReturnVal = dialog.returnValue;
            
            if (!ValueUtil.isNull(voReturnVal)) {
            }
        }, voInitValue);         
    }    
}

/*
 * 체크 박스 그룹에서 selection-change 이벤트 발생 시 호출.
 * 체크박스 그룹의 아이템을 선택하여 변경한 값이 저장된 후에 발생하는 이벤트.
 */
function onCbg_FAM_CHAR_SE_CD_NMSelectionChange(e){
    var cbg_FAM_CHAR_SE_CD_NM = e.control;
    
    selectChBoxGrpEtc(cbg_FAM_CHAR_SE_CD_NM.values);  
}

/*
 * 콤보 박스에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onCmb_LABOR_STTS_SE_CDItemClick(e){
    var cmb_LABOR_STTS_SE_CD = e.control;
    
    var grpList = app.lookup("grdEmpymnInfo");
    
    var rowIdx  = grpList.getSelectedRowIndex();
    var rowCol1 = grpList.getRow(rowIdx).getValue("LABOR_STTS_SE_CD");
    
    if(rowCol1 == '03'){
        grpList.getRow(rowIdx).setValue("OCCP_CL_SE_CD", null);
        grpList.getRow(rowIdx).setValue("CO_NM"        , null);
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_DGRI_ACQS_MTHD_SE_CDSelectionChange(e){
    var cmb_DGRI_ACQS_MTHD_SE_CD = e.control;
    
    var newSelect = e.newSelection;
    var newVal = newSelect[0].value;   
    var newLbl = newSelect[0].label       
    
    var grpList = app.lookup("grdAcbgStts");
    
    var rowIdx  = grpList.getSelectedRowIndex();
    var rowCol1 = grpList.getRow(rowIdx).getValue("DGRI_ACQS_MTHD_SE_CD");
    var sSchlNm = grpList.getRow(rowIdx).getValue("SCHL_NM");    
    
    if(rowCol1 == '2'){
        grpList.getRow(rowIdx).setValue("SCHL_NM"      , newLbl);
        grpList.getRow(rowIdx).setValue("MTCLTN_YMD"   , null);
        grpList.getRow(rowIdx).setValue("GRDTN_YMD"    , null);     
//        grpList.getRow(rowIdx).setValue("OUTC_SE_CD"   , "1");           
    }else{
        if(sSchlNm && sSchlNm.indexOf("검정고시") >= 0){
            grpList.getRow(rowIdx).setValue("SCHL_NM"      , null);
        }
    }    
}

/*
 * "이용자용" 버튼(btn_user01)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn_user01Click(e){
    var btn_user01 = e.control;
    
    // 파일 다운로드 처리
    var a = document.createElement('a');
    a.href = window.location.href + '/upfile/doc/form/attach/230120_consent_form_user.hwp';
    a.download = '청소년안전망시스템 개인정보수집이용제공동의서(전체단위업무)(표준)(이용자용).hwp';
    a.click();       
}

/*
 * "종사자용" 버튼(btn_user02)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn_user02Click(e){
    var btn_user02 = e.control;

    // 파일 다운로드 처리
    var a = document.createElement('a');
    a.href = window.location.href + '/upfile/doc/form/attach/230120_consent_form_worker.hwp';
    a.download = '청소년안전망시스템 개인정보수집이용제공동의서(전체단위업무)(표준)(종사자용).hwp';
    a.click();  
    
}

/*
 * "원스크린" 버튼(btnOneScreen)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnOneScreenClick(e){
    var btnOneScreen = e.control;
    
    if(msCrudType != "READ") return;    
    
    var sTrprInfoNo = util.DataMap.getValue(app, "dmDetail", "TRPR_INFO_NO");
    if(ValueUtil.isNull(sTrprInfoNo)) {
        util.Msg.alert(app, "선택된 대상자가 존재하지 않습니다.");
        return false;
    }

    var sendValue = {"TRPR_INFO_NO" : sTrprInfoNo};

    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_008", "원스크린", 1200, 760, function() {}, sendValue);    
}

/*
 * 루트 컨테이너에서 before-unload 이벤트 발생 시 호출.
 * 앱이 언로드되기 전에 발생하는 이벤트 입니다. 취소할 수 있습니다.
 */
function onBodyBeforeUnload(e){
    // 2002-06-28 YOO.CHI.HOON 
    // 저장여부 확인 위해 대상자 식별번호 체크 
    var vsTrprInfoNo = app.lookup("dmDetail").getValue("TRPR_INFO_NO"); // 대상자 식별번호
    var dmDetail = app.lookup("dmDetail").getDatas(); // dataMap json 으로 호출화면 return
    
    var psMsgId = "대상자 정보가 등록 되지 않았습니다.";
    var psaArgs = null;
    var psTitle = "대상자 등록";

    if (vsTrprInfoNo != null && vsTrprInfoNo != "null" && vsTrprInfoNo != "") {
        
        app.close(dmDetail);
    } else {
        util.Msg.alert(app, psMsgId, psaArgs, function(e) {
            
            app.close();
        }, psTitle);
    }
}
