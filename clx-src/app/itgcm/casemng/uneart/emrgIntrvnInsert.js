/************************************************
 * @파일명 : emrgIntrvnInsert.js
 * @프로그램명 :  
 * @작성자 : Kwon.Min.Seo
 * @작성일자: 2022. 6. 13. 오후 1:04:22
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util           = createCommonUtil();
var vsFormat       = app.getAppProperty("format");
var vdTodayDate    = moment().format(vsFormat); // 오늘일자
var vsToday        = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
var vsTime         = moment().subtract(0, "months").format("HHmm");     // 현재(시간)

var userId         = util.Auth.getUserInfo(app, "USER_ID"); // 사용자ID
var userNm         = util.Auth.getUserInfo(app, "USER_NM"); // 사용자명
var userContacts   = util.Auth.getUserInfo(app, "AGENCY_CONTACTS"); // 권한목록
var untTaskwkSeCd  = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD");     // 단위업무
var untTaskwk      = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무

// 2022-07-05 YOO.CHI.HOON user 정보 추가 ( 등록시 담당자정보 셋팅 )
var enfsnNo       = util.Auth.getUserInfo(app, "ENFSN_NO");                 // 종사자 번호
var instNm        = util.Auth.getUserInfo(app, "INST_NM");                  // 기관명
var instNo        = util.Auth.getUserInfo(app, "INST_NO");                  // 기관 번호

var trprInfoNo     = "";
var msCrudType     = "READ"; // step에 따른 탭 상태
var vsEmrgIntrvnNo = ""; // 긴급개입번호(EG)

/* 버튼권한 제어*/
var inqUseYn = "";     //조회버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
var dtlUseYn = "";     //상세조회버튼사용여부
var regUseYn = "";    //등록버튼사용여부
var mdfUseYn = "";    //수정버튼사용여부
var delUseYn = "";    //삭제버튼사용여부
var mngUseYn = "";    //관리버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다

//=================================================================================
// [Function]
//=================================================================================

/**
 * 상세 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDetail(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subDetail", function(pbSuccess) {
        if (pbSuccess) {
            
            app.lookup("cmnsinglefileupload_ATFINO").getFiles();            

            probmSttsSeCdComboBoxReadOnly();
            
            setdsEmrgIntrvnActnMatterRowCnt();
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
        // 저장 및 재조회 완료 후 조회상태 변경
        fn_setDtlCrud("READ");       
    });

    util.Control.redraw(app, "grpData");
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    // 프리폼 내 컬럼 유효성 체크
    if (!util.validate(app, "grpContsDef2")) return false; //긴급개입 정보
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            
            
            // 저장 후 재조회를 위한 긴급개입번호(EG)를 반환받는다.
            vsEmrgIntrvnNo = app.lookup("subSave").getMetadata("EMRG_INTRVN_NO");
            
            if(vsEmrgIntrvnNo == "" || vsEmrgIntrvnNo == "null" || vsEmrgIntrvnNo == null){
                
                util.Msg.alert(app, "긴급구조 내용이 삭제 되었습니다", "긴급구조 삭제");
                if(app.getRootAppInstance().hasAppMethod("getMenuPath")){
                        var voMenuInfo = util.Auth.getMenuInfo(app);
                        var vsCallPage = voMenuInfo.get("URL_ADDR");
                        vsCallPage = vsCallPage.replace(".clx", "");
                        var mdiCn = app.getRootAppInstance().lookup("mdiCn");
                        var vcFindItem = mdiCn.findItemWithAppID(vsCallPage);
                        mdiCn.close(vcFindItem);
                } 
                
            }else{
                util.Msg.alert(app, "긴급구조 내용이 등록 되었습니다", "긴급구조 등록");
                // 재조회용 dmDtlParam에 정보 저장
                app.lookup("dmSearch").setValue("EMRG_INTRVN_NO", vsEmrgIntrvnNo);
                // 재조회
                doDetail("save");
            }
        } else {
            util.Msg.alert(app, "INF-M000", "저장 실패!");
        }
    });
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function fn_setDtlCrud(psType) {
    
//    console.log("fn_setDtlCrud.psType=[" + psType +"]");
    
    fn_callCommCd(); // 공통코드 조회  (subOnload 호출)
    
    if (psType == "READ") {
        
        msCrudType = "READ";
        
        util.Control.setReadOnly(app, true, ["grpDef","grpDef2","grpDef3","grpDef4"]); // 대상자정보, 긴급구조정보, 조치정보
        
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]); // 저장, 취소
        util.Control.setVisible(app,  true,  ["btnTrprInsertRead"]);       // 대상자정보        
        if(mdfUseYn == 'Y') util.Control.setVisible(app, true , ["btnUpdate"]); // 삭제
        if(delUseYn == 'Y') util.Control.setVisible(app, true , ["btnDelete"]); // 삭제
        if(regUseYn == 'Y') util.Control.setVisible(app, true , ["btnTrprInsert"]); // 대상자등록
    } else {
        
        if (psType == "CREATE") {
            
            msCrudType = "CREATE";
            
            util.Control.setVisible(app,  false, ["btnTrprInsertRead"]);       // 대상자정보            
            util.Control.setVisible(app, false, ["btnUpdate", "btnRestore"]);  // 수정, 취소
            if(regUseYn == 'Y') util.Control.setVisible(app, true , ["btnSave"]); // 저장
            if(regUseYn == 'Y') util.Control.setVisible(app, true , ["btnTrprInsert"]); // 대상자등록
            
            util.Control.setReadOnly(app, true, ["grpDef4"]);
            
        } else if (psType == "UPDATE") {
            
            msCrudType = "UPDATE";
            
            util.Control.setReadOnly(app, false, ["grpDef","grpDef2","grpDef3","grpDef4"]);      // 대상자정보, 긴급구조정보, 조치정보
            util.Control.setVisible(app,  true, ["btnTrprInsertRead"]);       // 대상자정보              
            util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]); // 수정, 삭제
            if(regUseYn == 'Y') util.Control.setVisible(app, true , ["btnSave", "btnRestore"]); // 저장, 취소
            if(regUseYn == 'Y') util.Control.setVisible(app, true , ["btnTrprInsert"]); // 대상자등록            
        }
    }
   
    util.Control.redraw(app, "grpData");
}
/**
 * 공통코드 조회
 */
function fn_callCommCd() {
    
    /*공통 서비스 호출 (공통코드)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
        /* 공통코드 미지원 필터(삭제, 미지원)*/ 
        /* 2022-12-19 공통코드 필터 / 공통코드 삭제 or 미지원 저장 불가*/
        var vcCmbList = AppUtil.getComponentList(app, "grpData", "combobox");
        var vcRdoList = AppUtil.getComponentList(app, "grpData", "radiobutton");
        var filterExp = "label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0"; 
        
        for (var idx = 0; idx < vcCmbList.length; idx++){
            
            var vcCmbId    = vcCmbList[idx].id;
            var vcCmbCtrol = app.lookup(vcCmbId);
            
            var cmbFbl  = vcCmbCtrol.fieldLabel;
            var cmbText = vcCmbCtrol.text;
    
             /* 코드필터*/
            if(vcCmbId != "" && vcCmbId != null){
                 vcCmbCtrol.filterExp = filterExp;
            }   
        }          
        for (var idx = 0; idx < vcRdoList.length; idx++){
            
            var vcRdoId    = vcRdoList[idx].id;
            var vcRdoCtrol = app.lookup(vcRdoId);
            
            var rdoFbl  = vcRdoCtrol.fieldLabel;
            var rdoText = vcRdoCtrol.text;
    
             /* 코드필터*/
            if(vcRdoId != "" && vcRdoId != null){
                 vcRdoCtrol.filterExp = filterExp;
            }   
        }  
            // 목록화면에서 상세에 setDtlInfo 함수실행요청시 subOnload 서브미션의
            // done 여부를 알수 없기 때문에 redraw 적용
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 문제상태및원인분류코드 상위분류 선택시 하위 분류가 없는경우 비활성화 처리 
 * @param {Number} vsNewVal 선택한 분류콤보박스 value
 * @param {String} codeId 선택한 분류 공통코드 아이디
    PROBM_STTS_LCLAS_SE_CD 문제상태대분류
    PROBM_STTS_MLSFC_SE_CD 문제상태중분류
    PROBM_STTS_SCLAS_SE_CD 문제상태소분류
    PROBM_CAS_LCLAS_SE_CD  문제원인대분류
    PROBM_CAS_SCLAS_SE_CD  문제원인소분류
 */
function selectProbmSection(vsNewVal, CodeId) {
    
    // param Null 일경우 return false
    if (ValueUtil.isNull(vsNewVal)) return false;
    if (ValueUtil.isNull(CodeId)) return false;
    
    // 문제상태대분류, 문제원인대/소분류 기타(입력 선택시)
    comboEtcValueCheck(CodeId);
    
    // 문제상태및원인 분류 콤보박스
    var vcCmbProbmLv2 = app.lookup("cmb_PROBM_STTS_MLSFC_SE_CD");
    var vcCmbProbmLv3 = app.lookup("cmb_PROBM_STTS_SCLAS_SE_CD");
    
    // 문제상태대분류
    if (CodeId == "PROBM_STTS_LCLAS_SE_CD") {
        // 대분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv2.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
        vcCmbProbmLv3.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
        // 대분류 변경시 하위 콤보 초기화
        vcCmbProbmLv2.putValue("");
        vcCmbProbmLv3.putValue("");
        // 문제상태중분류
    } else if (CodeId == "PROBM_STTS_MLSFC_SE_CD") {
        // 중분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv3.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
        // 중분류 변경시 하위 콤보 초기화
        vcCmbProbmLv3.putValue("");
    }
    
    // 하위분류 콤보박스 rowCount 개수 확인
    var rowCnt = [vcCmbProbmLv2.getItemCount(), vcCmbProbmLv3.getItemCount()];
    rowCnt.forEach(function(rowCnt, idx) {
//        console.log("rowCnt=[" + idx + "] = " + rowCnt + "");
        
        // 하위분류가 유무 여부 체크
        if (rowCnt == 0) {
            /* 하위분류 없음 */
            switch (idx) {
                case 0:
                    util.Control.setEnable(app, false, "cmb_PROBM_STTS_MLSFC_SE_CD");
                    break;
                case 1:
                    util.Control.setEnable(app, false, "cmb_PROBM_STTS_SCLAS_SE_CD");
                    break;
            }
        } else {
            switch (idx) {
                case 0:
                    util.Control.setEnable(app, true, "cmb_PROBM_STTS_MLSFC_SE_CD");
                    break;
                case 1:
                    util.Control.setEnable(app, true, "cmb_PROBM_STTS_SCLAS_SE_CD");
                    break;
            }
        }
    });
}

function comboEtcValueCheck(CodeId) {
    
    if (ValueUtil.isNull(CodeId)) return false;
    
    var vcGrdProbmFormLot = app.lookup("grp3").getLayout(); // 프리폼 레이아웃
    var vcProbmSttsCasCode = app.lookup("dsEmrgIntrvnDetail"); // dataMap
    
    var vcCmbLv1Val = vcProbmSttsCasCode.getValue(0, "PROBM_STTS_LCLAS_SE_CD");
    var vcCmbLv2Val = vcProbmSttsCasCode.getValue(0, "PROBM_STTS_MLSFC_SE_CD");
    var vcCmbLv3Val = vcProbmSttsCasCode.getValue(0, "PROBM_STTS_SCLAS_SE_CD");
    
    var dsProbmSttsLclasSeCd = app.lookup("dsProbmSttsLclasSeCd");
    var dsProbmSttsMlsfcSeCd = app.lookup("dsProbmSttsMlsfcSeCd");
    var dsProbmSttsSclasSeCd = app.lookup("dsProbmSttsSclasSeCd");
//    console.log(CodeId);
    switch (CodeId) {
        
        case "PROBM_STTS_LCLAS_SE_CD": // 문제상태대분류
            var arrCmbLv1Val = [];
            var arrCmbLv1EtcVal = [];
            
            dsProbmSttsLclasSeCd.getRowDataRanged().forEach(function(dsProbmSttsLclasSeCd, idx) {
                
                var valueNm = dsProbmSttsLclasSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value = dsProbmSttsLclasSeCd.CMMNS_CD_VALUE;
                if (valueNm == "기타") {
                    arrCmbLv1EtcVal.push(value);
                } else {
                    arrCmbLv1Val.push(value);
                }
            });
            for (var i = 0; i < arrCmbLv1Val.length; i++) {
                if (arrCmbLv1EtcVal[i] == vcCmbLv1Val) {
                    vcGrdProbmFormLot.setColumnVisible(3, true);
                    //                    vcGrdProbmFormLot.setRowVisible(3, true);
                    util.Control.setFocus(app, "ipb_ACTN_ETC_CN");
                } else if (arrCmbLv1Val[i] == vcCmbLv1Val) {
                    util.Control.reset(app, "ipb_ACTN_ETC_CN");
                    vcGrdProbmFormLot.setColumnVisible(3, false);
                    //                    vcGrdProbmFormLot.setRowVisible(3, false);
                }
            }
            break;
        case "PROBM_STTS_MLSFC_SE_CD": // 문제상태중분류
            var arrCmbLv2Val = [];
            var arrCmbLv2EtcVal = [];
            
            dsProbmSttsMlsfcSeCd.getRowDataRanged().forEach(function(dsProbmSttsMlsfcSeCd, idx) {
                var valueNm = dsProbmSttsMlsfcSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value = dsProbmSttsMlsfcSeCd.CMMNS_CD_VALUE;
                
                // 기타 다건일 경우
                if (valueNm == "기타") {
                    arrCmbLv2EtcVal.push(value);
                } else {
                    arrCmbLv2Val.push(value);
                }
            });
            for (var i = 0; i < arrCmbLv2Val.length; i++) {
                if (arrCmbLv2EtcVal[i] == vcCmbLv2Val) {
                    vcGrdProbmFormLot.setColumnVisible(3, true);
                    //                    vcGrdProbmFormLot.setRowVisible(3, true);
                    util.Control.setFocus(app, "ipb_ACTN_ETC_CN");
                } else if (arrCmbLv2Val[i] == vcCmbLv2Val) {
                    util.Control.reset(app, "ipb_ACTN_ETC_CN");
                    vcGrdProbmFormLot.setColumnVisible(3, false);
                    //                    vcGrdProbmFormLot.setRowVisible(3, false);
                }
            }
            break;
        case "PROBM_STTS_SCLAS_SE_CD": // 문제상태소분류
            var arrCmbLv3Val = [];
            var arrCmbLv3EtcVal = [];
            
            dsProbmSttsSclasSeCd.getRowDataRanged().forEach(function(dsProbmSttsSclasSeCd, idx) {
                
                var valueNm = dsProbmSttsSclasSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value = dsProbmSttsSclasSeCd.CMMNS_CD_VALUE;
                
                if (valueNm == "기타") {
                    arrCmbLv3EtcVal.push(value);
                } else {
                    arrCmbLv3Val.push(value);
                }
            });
            
            for (var i = 0; i < arrCmbLv3Val.length; i++) {
                if (arrCmbLv3EtcVal[i] == vcCmbLv3Val) {
                    vcGrdProbmFormLot.setColumnVisible(3, true);
                    //                    vcGrdProbmFormLot.setRowVisible(3, true);
                    util.Control.setFocus(app, "ipb_ACTN_ETC_CN");
                } else if (arrCmbLv3Val[i] == vcCmbLv3Val) {
                    util.Control.reset(app, "ipb_ACTN_ETC_CN");
                    vcGrdProbmFormLot.setColumnVisible(3, false);
                    //                    vcGrdProbmFormLot.setRowVisible(3, false);
                }
            }
            break;
    }
}

function probmSttsSeCdComboBoxEtcReadOnly(CodeId) {
    
    if (ValueUtil.isNull(CodeId)) return false;

    // 대,중,소 값이 없는경우
    // 대분류에만 값이 있는 경우
    // 대분류, 중분류에만 값이 있는 경우
    // 대분류, 중분류, 소분류에 값이 있는 경우
    // 대분류, 중분류, 소분류, 기타칸에 값이 있는경우
    
    var dsEmrgIntrvnDetail = app.lookup("dsEmrgIntrvnDetail");
    
    var vcEtcInput  = app.lookup("ipb_ACTN_ETC_CN");
    
    var vcGrdProbmFormLot = app.lookup("grp3").getLayout(); // 프리폼 레이아웃
    var vcProbmSttsCasCode = app.lookup("dsEmrgIntrvnDetail"); // dataMap
    
    var vcCmbLv1Val   = vcProbmSttsCasCode.getValue(0, "PROBM_STTS_LCLAS_SE_CD");
    var vcCmbLv2Val   = vcProbmSttsCasCode.getValue(0, "PROBM_STTS_MLSFC_SE_CD");
    var vcCmbLv3Val   = vcProbmSttsCasCode.getValue(0, "PROBM_STTS_SCLAS_SE_CD");
    var vcEtcInputVal = vcProbmSttsCasCode.getValue(0, "ACTN_ETC_CN");
    
    var dsProbmSttsLclasSeCd = app.lookup("dsProbmSttsLclasSeCd");
    var dsProbmSttsMlsfcSeCd = app.lookup("dsProbmSttsMlsfcSeCd");
    var dsProbmSttsSclasSeCd = app.lookup("dsProbmSttsSclasSeCd");

    switch (CodeId) {
        
        case "PROBM_STTS_LCLAS_SE_CD": // 문제상태대분류
            var arrCmbLv1Val    = [];
            var arrCmbLv1EtcVal = [];
            
            dsProbmSttsLclasSeCd.getRowDataRanged().forEach(function(dsProbmSttsLclasSeCd, idx) {
                
                var valueNm = dsProbmSttsLclasSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value = dsProbmSttsLclasSeCd.CMMNS_CD_VALUE;
                if (valueNm == "기타") {
                    arrCmbLv1EtcVal.push(value);
                } else {
                    arrCmbLv1Val.push(value);
                }
            });
            for (var i = 0; i < arrCmbLv1Val.length; i++) {
                if (arrCmbLv1EtcVal[i] == vcCmbLv1Val) {
                    vcGrdProbmFormLot.setColumnVisible(3, true);
                    vcEtcInput.style.setClasses("non-readonly");
                    
                } else if (arrCmbLv1Val[i] == vcCmbLv1Val) {
                    util.Control.reset(app, "ipb_ACTN_ETC_CN");
                    vcGrdProbmFormLot.setColumnVisible(3, false);
                }
            }
            break;
        case "PROBM_STTS_MLSFC_SE_CD": // 문제상태중분류
            var arrCmbLv2Val    = [];
            var arrCmbLv2EtcVal = [];
            
            dsProbmSttsMlsfcSeCd.getRowDataRanged().forEach(function(dsProbmSttsMlsfcSeCd, idx) {
                var valueNm = dsProbmSttsMlsfcSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value = dsProbmSttsMlsfcSeCd.CMMNS_CD_VALUE;
                
                // 기타 다건일 경우
                if (valueNm == "기타") {
                    arrCmbLv2EtcVal.push(value);
                } else {
                    arrCmbLv2Val.push(value);
                }
            });
            for (var i = 0; i < arrCmbLv2Val.length; i++) {
                if (arrCmbLv2EtcVal[i] == vcCmbLv2Val) {
                    vcGrdProbmFormLot.setColumnVisible(3, true);
                    vcEtcInput.style.setClasses("non-readonly");
                } else if (arrCmbLv2Val[i] == vcCmbLv2Val) {
                    util.Control.reset(app, "ipb_ACTN_ETC_CN");
                    vcGrdProbmFormLot.setColumnVisible(3, false);
                }
            }
            break;
        case "PROBM_STTS_SCLAS_SE_CD": // 문제상태소분류
            var arrCmbLv3Val = [];
            var arrCmbLv3EtcVal = [];
            
            dsProbmSttsSclasSeCd.getRowDataRanged().forEach(function(dsProbmSttsSclasSeCd, idx) {
                
                var valueNm = dsProbmSttsSclasSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value = dsProbmSttsSclasSeCd.CMMNS_CD_VALUE;
                
                if (valueNm == "기타") {
                    arrCmbLv3EtcVal.push(value);
                } else {
                    arrCmbLv3Val.push(value);
                }
            });
            
            for (var i = 0; i < arrCmbLv3Val.length; i++) {
                if (arrCmbLv3EtcVal[i] == vcCmbLv3Val) {
                    vcGrdProbmFormLot.setColumnVisible(3, true);
                    vcEtcInput.style.setClasses("non-readonly");
                } else if (arrCmbLv3Val[i] == vcCmbLv3Val) {
                    util.Control.reset(app, "ipb_ACTN_ETC_CN");
                    vcGrdProbmFormLot.setColumnVisible(3, false);
                }
            }
            break;
    }
}

/**
 * 문제상태코드 값 여부에 따라 READ 상태에서 테두리 표기 여부
 */
function probmSttsSeCdComboBoxReadOnly (){
    
    // 대,중,소 값이 없는경우
    // 대분류에만 값이 있는 경우
    // 대분류, 중분류에만 값이 있는 경우
    // 대분류, 중분류, 소분류에 값이 있는 경우
    // 대분류, 중분류, 소분류, 기타칸에 값이 있는경우

    var dsEmrgIntrvnDetail = app.lookup("dsEmrgIntrvnDetail");
    
    var vcLv1Combo  = app.lookup("cmb_PROBM_STTS_LCLAS_SE_CD");    
    var vcLv2Combo  = app.lookup("cmb_PROBM_STTS_MLSFC_SE_CD");    
    var vcLv3Combo  = app.lookup("cmb_PROBM_STTS_SCLAS_SE_CD");    
    var vcEtcInput  = app.lookup("ipb_ACTN_ETC_CN");
    
    var vcGrdProbmFormLot = app.lookup("grp3").getLayout(); // 프리폼 레이아웃
    
    var vcLv1ComboVal = dsEmrgIntrvnDetail.getValue(0, "PROBM_STTS_LCLAS_SE_CD");
    var vcLv2ComboVal = dsEmrgIntrvnDetail.getValue(0, "PROBM_STTS_MLSFC_SE_CD");
    var vcLv3ComboVal = dsEmrgIntrvnDetail.getValue(0, "PROBM_STTS_SCLAS_SE_CD");
    var vcEtcInputVal = dsEmrgIntrvnDetail.getValue(0, "ACTN_ETC_CN");
    
    if (vcLv1ComboVal != "" && vcLv2ComboVal == "" && vcLv3ComboVal == ""){
        vcLv1Combo.style.setClasses("non-readonly");
        vcLv2Combo.enabled = false;
        vcLv3Combo.enabled = false;
        probmSttsSeCdComboBoxEtcReadOnly("PROBM_STTS_LCLAS_SE_CD");
        
    }else if(vcLv1ComboVal != null && vcLv2ComboVal != "" && vcLv3ComboVal == ""){
        vcLv1Combo.style.setClasses("non-readonly");
        vcLv2Combo.style.setClasses("non-readonly");
        vcLv3Combo.enabled = false;
        probmSttsSeCdComboBoxEtcReadOnly("PROBM_STTS_MLSFC_SE_CD");
    }else if(vcLv1ComboVal != "" && vcLv2ComboVal != "" && vcLv3ComboVal != ""){
        vcLv1Combo.style.setClasses("non-readonly");
        vcLv2Combo.style.setClasses("non-readonly");
        vcLv3Combo.style.setClasses("non-readonly");
        probmSttsSeCdComboBoxEtcReadOnly("PROBM_STTS_SCLAS_SE_CD");
        
    }else if(vcLv1ComboVal != "" && vcLv2ComboVal != "" && vcLv3ComboVal != "" && vcEtcInputVal != ""){
        vcLv1Combo.style.setClasses("non-readonly");
        vcLv2Combo.style.setClasses("non-readonly");
        vcLv3Combo.style.setClasses("non-readonly");
        vcGrdProbmFormLot.setColumnVisible(3, true);
    }
}

/**
 * 긴급개입조치구분코드 ( 02 : 기관연계 ) 일경우 긴급개입외부연계구분코드 ( 09 : 기타(직접입력)) 일경우 기타 
*/
function EmrgIntrvnOutsdLinkSeCdVisible (){
    
    var vcGrdFormLot = app.lookup("grp1").getLayout();
    
    var vcLv1ComboVal = app.lookup("cmb_EMRG_INTRVN_ACTN_SE_CD").value;
    var vcLv2ComboVal = app.lookup("cmb_EMRG_INTRVN_OUTSD_LINK_SE_CD").value;
    
    var vcEtcInput    = app.lookup("ipb_OUTSD_LINK_ETC_CN")
    
    
    switch(vcLv1ComboVal){
        case "02" : //상위코드 02(기관연계)
            if (vcLv2ComboVal == "09"){     // 기타(직접입력)
                vcGrdFormLot.setColumnVisible(2, false);
            }
            break;
        default :
            vcGrdFormLot.setColumnVisible(2, true);
    }   
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange( /* cpr.events.CPropertyChangeEvent */ e) {
    
    /* 2023-02-21 YOO.CHI.HOON 버튼권한 최종 추가*/
    if(e.property == "btnUseYn"){
        inqUseYn = e.newValue["INQ_BUTTON_USE_YN"];         //조회버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
        dtlUseYn = e.newValue["DTL_INQ_BUTTON_USE_YN"];     //상세조회버튼사용여부
        mngUseYn = e.newValue["MNG_BUTTON_USE_YN"];       //관리버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다      
        regUseYn = e.newValue["REG_BUTTON_USE_YN"];         //등록버튼사용여부
        mdfUseYn = e.newValue["MDFCN_BUTTON_USE_YN"];       //수정버튼사용여부
        delUseYn = e.newValue["DEL_BUTTON_USE_YN"];         //삭제버튼사용여부
        
        fn_setDtlCrud(msCrudType);         
        
    }     
    if (e.property == "type") {

        if (e.newValue == "READ") {
            
            msCrudType = 'READ';
            
        } else if (e.newValue == "CREATE") {
            
            // insert rowData 생성
            app.lookup("dsEmrgIntrvnDetail").insertRow(0);
            
            msCrudType = 'CREATE';
            
            app.lookup("dsEmrgIntrvnDetail").setValue(0, "UNT_TASKWK_SE_CD", untTaskwk);
            
            app.lookup("dsEmrgIntrvnDetail").setValue(0, "PRCS_YMD"      , vsToday);
            app.lookup("dsEmrgIntrvnDetail").setValue(0, "ACTN_YMD"      , vsToday);
            app.lookup("dsEmrgIntrvnDetail").setValue(0, "CONSTT_NO"     , enfsnNo);
            app.lookup("dsEmrgIntrvnDetail").setValue(0, "CONSTT_NM"     , userNm);
            app.lookup("dsEmrgIntrvnDetail").setValue(0, "CONSTT_INST_NO", instNo);
            app.lookup("dsEmrgIntrvnDetail").setValue(0, "CONSTT_INST_NM", instNm);
            app.lookup("dsEmrgIntrvnDetail").setValue(0, "RCPT_YMD"           , vsToday);
            app.lookup("dsEmrgIntrvnDetail").setValue(0, "RCPT_HR"            , vsTime);
            
            app.lookup("sipb_TRPR_NM").focus();
   
            fn_setDtlCrud(msCrudType);     
        }
    } else if (e.property == "data") {
        
        app.lookup("dmSearch").build(e.newValue);
        
        msCrudType = 'READ';        
        
        // 발굴목록(부모) 화면에서 파라메터 넘겨준 갓 셋팅(DSCSN_NO => EMRG_INTRVN_NO)
        var vcDscsnNo = app.lookup("dmSearch").getValue("DSCSN_NO");
        app.lookup("dmSearch").setValue("EMRG_INTRVN_NO", vcDscsnNo);
        
        // 상세조회
        doDetail();
        fn_setDtlCrud(msCrudType);     
    }
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick( /* cpr.events.CMouseEvent */ e) {
    
    var btnRestore = e.control;
    
    // 상세조회
    doDetail();
    fn_setDtlCrud("READ");
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnUpdate2 = e.control;
    fn_setDtlCrud("UPDATE");
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    var btnSave = e.control;
    
    var dsEmrgIntrvnDetail = app.lookup("dsEmrgIntrvnDetail");
    var updateState        = dsEmrgIntrvnDetail.getRowStatedCount(cpr.data.tabledata.RowState.UPDATED);
    
    if (msCrudType == "UPDATE"){
        
//        if (updateState <= 0) {
//            var psTitle = "정보수정";
//            var psMsgId = "수정된 사항이 없습니다.";
//            
//            util.Msg.alert(app, psMsgId, null, function() {}, psTitle);
//            return false;
//        }
    }
    
 // 미지원/삭제 코드 선택 확인
     var bFlag = true;
     var sMsg  = "";
 
     var comList = AppUtil.getComponentList(app, "grpData", "combobox");
     for(var i=0; i<comList.length; i++) {
         var comObj = comList[i];
 
         var sText       = comObj.text;
         var sFiledLabel = comObj.fieldLabel;
 
         if(comObj.enabled && !comObj.readonly) {
             if(sText.indexOf('삭제') > -1 || sText.indexOf('미지원') > -1) {
                 bFlag = false;
 
                 if(ValueUtil.isNull(sMsg)) {
                     sMsg = sFiledLabel + "을(를) 확인해 주세요.";
                 } else {
                     sMsg = sMsg + "\n" + sFiledLabel + "을(를) 확인해 주세요.";
                 }
             }
         }
     }
     
     comList = AppUtil.getComponentList(app, "grpData", "radiobutton");
     for(var i=0; i<comList.length; i++) {
         var comObj = comList[i];
 
         var sText       = comObj.text;
         var sFiledLabel = comObj.fieldLabel;
 
         if(comObj.enabled && !comObj.readonly) {
             if(sText.indexOf('삭제') > -1 || sText.indexOf('미지원') > -1) {
                 bFlag = false;
 
                 if(ValueUtil.isNull(sMsg)) {
                     sMsg = sFiledLabel + "을(를) 확인해 주세요.";
                 } else {
                     sMsg = sMsg + "\n" + sFiledLabel + "을(를) 확인해 주세요.";
                 }
             }
         }
     }
 
     if(!bFlag) {
         util.Msg.alert(app, sMsg);
         return false;
     }    
    
    var sTrprNm            = app.lookup("dsEmrgIntrvnDetail").getRowData(0).TRPR_NM;
    if (sTrprNm == null || sTrprNm == "" || sTrprNm.length < 0) {
        var psTitle = "대상자정보";
        var psMsgId = "대상자가 선택되지 않았습니다.\n대상자를 조회하여 선택하시기 바랍니다.";
        
        util.Msg.alert(app, psMsgId, null, function() {}, psTitle);
        return false;
    }
    
    if (!util.validate(app, "sipb_CONSTT_NM")) return false;  // 상담자명
    if (!util.validate(app, "grpContsDef2")) return false;  // 의뢰경로 required 체크포함
    if (!util.validate(app, "grpContsDef3")) return false;  // 조치내용 required 체크포함
    
    var actnEtcCn = app.lookup("txa_ACTN_ETC_CN").value;
    var actnEtcCnLen = (new TextEncoder().encode(actnEtcCn)).length;
    if (actnEtcCnLen > 2000) {
        var msg = "조치 내용의 길이가 " + actnEtcCnLen + " byte 로서 입력 최대 길이인 2000 byte 를 초과합니다.";
        msg += "\n영문자, 숫자는 1 byte, 한글은 한 글자가 3 byte 입니다.";
        msg += "\n조치 내용의 길이를 조정해주시기 바랍니다.";
        
        util.Msg.alert(app, msg);
        return false;
    }
    
    util.Msg.confirm(app, "입력하신 내용을 저장하시겠습니까?", null, function() {
        
        // 저장 하시겠습니까?
//        doSave(); // 상세저장
        
        var vcFileUpload = app.lookup("cmnsinglefileupload_ATFINO");
        vcFileUpload.send(doSave);         
        
    }, function() {
        
    }, "긴급구조 등록");
}
/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e) {
    var btnDelete = e.control;
    
   app.lookup("dsEmrgIntrvnDetail").setRowState(0, cpr.data.tabledata.RowState.DELETED);     
    util.Msg.confirm(app, "CRM-M002", null, function() {
        
        // 삭제 하시겠습니까?
        doSave(); // 상세저장
    }, function() {
        
    }, "삭제확인");
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick2(e){
    var btnClose = e.control;
    
    /* 2022-12-06 YOO.CHI.HOON 
     * 1. 팝업
        ==> 닫기버튼 추가. 닫기버튼의 위치는 팝업 하단 맨 오른쪽
       2. 목록에서 등록 및 상세 탭
        ==> 목록에서 등록 및 상세탭으로 들어갈시 같은 탭에서 동작하는건 오른쪽 맨 하단에 목록 버튼 추가
        ==> 등록 및 상세탭이 별도로 열리는 화면은 닫기버튼을 화면 하단 맨 오른쪽 위치
     */
    if(app.getRootAppInstance().hasAppMethod("getMenuPath")){
            var voMenuInfo = util.Auth.getMenuInfo(app);
        
            var vsCallPage = voMenuInfo.get("URL_ADDR");
            
            vsCallPage = vsCallPage.replace(".clx", "");
            
            var mdiCn = app.getRootAppInstance().lookup("mdiCn");
            var vcFindItem = mdiCn.findItemWithAppID(vsCallPage);
            mdiCn.close(vcFindItem);
    }    
}


/*
 * "대상자정보등록"에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnTrprInsertClick( /* cpr.events.CMouseEvent */ e) {
    
    var btnTrprInsert = e.control;
    var detailUrl = "app/itgcm/bizcmmns/popup/trprInqInsertPop";
    var detailTtile = "대상자 등록"
    var type = "CREATE"; // 화면속성 설정 
    var sCaseTrprTypeSeCd = "12"; // 사례대상자유형구분코드 12(긴급구조대상자)
    var voInitValue      = {"type" : type,
                            "CASE_TRPR_TYPE_SE_CD" : sCaseTrprTypeSeCd
                           };
    
    util.Dialog.open(app, detailUrl, detailTtile, 1250, 900, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            
            util.Control.setValue(app, "ipb_TRPR_INFO_NO", voReturnVal["TRPR_INFO_NO"]);
            util.Control.setValue(app, "ipb_TRPR_NM", voReturnVal["TRPR_NM"]);
            util.Control.setValue(app, "rdb_SXDC_SE_CD", voReturnVal["SXDC_SE_CD"]);
            util.Control.setValue(app, "ipb_PRTCR_NM", voReturnVal["PRTCR_NM"]);
            util.Control.setValue(app, "opt_TRPR_BRTH_YMD", voReturnVal["TRPR_BRTH_YMD"]);
        }
        
    }, voInitValue);
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_TRPR_NMClick(e){
    var sipb_TRPR_NM = e.control;
    
    // 2022-09-07 YOO.CHI.HOON 긴급구조 화면 전체 수정
        var inintValue = {"CHK_CD" : ""}
        
        util.Dialog.open(app, "app/itgcm/bizcmmns/popup/trprInfoInqPop", "대상자정보 조회", 1400, 600, function(e) {
            
            var dialog = e.control;
            var voReturnVal = dialog.returnValue;
            
            if (!ValueUtil.isNull(voReturnVal)) {
                
                var voDataSet = app.lookup("dsEmrgIntrvnDetail");
                
                voDataSet.setValue(0, "TRPR_NM"         , voReturnVal["TRPR_NM"]); //성명
                voDataSet.setValue(0, "INDV_IDNTFC_NO"  , (voReturnVal["INDV_IDNTFC_NO"] == null ? "" : voReturnVal["INDV_IDNTFC_NO"])); //개인식별번호
                voDataSet.setValue(0, "CASE_MNG_NO"     , voReturnVal["CASE_MNG_NO"]); //사례관리번호
                voDataSet.setValue(0, "TRPR_INFO_NO"    , voReturnVal["TRPR_INFO_NO"]); //대상자번호
                voDataSet.setValue(0, "TRPR_BRTH_YMD"   , voReturnVal["TRPR_BRTH_YMD"]); //생년월일
                voDataSet.setValue(0, "SXDC_SE_CD"      , voReturnVal["SXDC_SE_CD"]); //성별
                voDataSet.setValue(0, "SNS_SE_CD"       , voReturnVal["SNS_SE_CD"]); //SNS구분
                voDataSet.setValue(0, "MSNGR_ID"        , voReturnVal["MSNGR_ID"]); //SNS아이디
                voDataSet.setValue(0, "RRNO_ENCPT"      , voReturnVal["RRNO_ENCPT"]); //주민번호
                voDataSet.setValue(0, "TRPR_TELNO"      , voReturnVal["TRPR_TELNO"]); //전화번호
                voDataSet.setValue(0, "MBL_TELNO"       , voReturnVal["MBL_TELNO"]); //휴대전화
                voDataSet.setValue(0, "EML_ADDR"        , voReturnVal["EML_ADDR"]); //이메일
                voDataSet.setValue(0, "ZIP"             , voReturnVal["ZIP"]); //우편번호
                voDataSet.setValue(0, "PST_ADDR"        , voReturnVal["PST_ADDR"]); //우편주소
                voDataSet.setValue(0, "DADDR"           , voReturnVal["DADDR"]); //상세주소
                
                util.Control.redraw(app, "grpContsDef");
            }
        }, inintValue);
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_TRPR_NMClear(e){
    var sipb_TRPR_NM = e.control;
    
    var voDataSet = app.lookup("dsEmrgIntrvnDetail");
    
    voDataSet.setValue(0, "TRPR_NM"         , null); //성명
    voDataSet.setValue(0, "CASE_MNG_NO"     , null); //사례관리번호
    voDataSet.setValue(0, "TRPR_INFO_NO"    , null); //대상자번호
    voDataSet.setValue(0, "TRPR_BRTH_YMD"   , null); //생년월일
    voDataSet.setValue(0, "SXDC_SE_CD"      , null); //성별
    voDataSet.setValue(0, "RRNO_ENCPT"      , null); //주민번호
    voDataSet.setValue(0, "TRPR_TELNO"      , null); //전화번호
    voDataSet.setValue(0, "MBL_TELNO"       , null); //휴대전화
    voDataSet.setValue(0, "EML_ADDR"        , null); //이메일
    voDataSet.setValue(0, "ZIP"             , null); //우편번호
    voDataSet.setValue(0, "PST_ADDR"        , null); //우편주소
    voDataSet.setValue(0, "DADDR"           , null); //상세주소
    
    util.Control.redraw(app, "grpContsDef");    
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_EMRG_INTRVN_ACTN_SE_CDSelectionChange(e) {
    var cmb_EMRG_INTRVN_ACTN_SE_CD = e.control;
    
    // 2022-09-07 YOO.CHI.HOON 긴급구조 화면 전체 수정
    
    var vcGrdFormLot = app.lookup("grp1").getLayout();
    // 긴급개입외부연계구분코드 dataSet
    var dsEmrgIntrvnOutsdLinkSeCd = app.lookup("dsEmrgIntrvnOutsdLinkSeCd");
    
    // 긴급개입조치구분코드 값     ( 01 : 직접 개입(출동 및 구조), 02 : 기관 연계, 03 : 정보 제공, 04 : 조치 불가(연락두절 등) )
    var vcEmrgIntrvnActnSeCdVal = cmb_EMRG_INTRVN_ACTN_SE_CD.value;
    
    if (vcEmrgIntrvnActnSeCdVal == "01") {
//        console.log(vcEmrgIntrvnActnSeCdVal);
        
        util.Control.reset(app, ["cmb_EMRG_INTRVN_OUTSD_LINK_SE_CD", "ipb_OUTSD_LINK_ETC_CN"]);
        vcGrdFormLot.setColumnVisible(2, false);
        util.Control.setEnable(app, false, "cmb_EMRG_INTRVN_OUTSD_LINK_SE_CD");
        
        app.lookup("cmb_EMRG_INTRVN_OUTSD_LINK_SE_CD").userAttr("required", "N");        
        
    } else if (vcEmrgIntrvnActnSeCdVal == "02") {
//        console.log(vcEmrgIntrvnActnSeCdVal);
        
        util.Control.setEnable(app, true, "cmb_EMRG_INTRVN_OUTSD_LINK_SE_CD");
        dsEmrgIntrvnOutsdLinkSeCd.setFilter("UP_CMMNS_CD_VALUE ==" + 02 + "");
        util.Control.setFocus(app, "cmb_EMRG_INTRVN_OUTSD_LINK_SE_CD");
        
        app.lookup("cmb_EMRG_INTRVN_OUTSD_LINK_SE_CD").userAttr("required", "Y");
        
    } else if (vcEmrgIntrvnActnSeCdVal == "03") {
//        console.log(vcEmrgIntrvnActnSeCdVal);
        
        util.Control.setEnable(app, true, "cmb_EMRG_INTRVN_OUTSD_LINK_SE_CD");
        dsEmrgIntrvnOutsdLinkSeCd.setFilter("UP_CMMNS_CD_VALUE ==" + 03 + "");
        util.Control.setFocus(app, "cmb_EMRG_INTRVN_OUTSD_LINK_SE_CD");
        
        app.lookup("cmb_EMRG_INTRVN_OUTSD_LINK_SE_CD").userAttr("required", "Y");     
        
        
    } else if (vcEmrgIntrvnActnSeCdVal == "04") {
//        console.log(vcEmrgIntrvnActnSeCdVal);
        
        util.Control.reset(app, ["cmb_EMRG_INTRVN_OUTSD_LINK_SE_CD", "ipb_OUTSD_LINK_ETC_CN"]);
        vcGrdFormLot.setColumnVisible(2, false);        
        util.Control.setEnable(app, false, "cmb_EMRG_INTRVN_OUTSD_LINK_SE_CD");
        
        app.lookup("cmb_EMRG_INTRVN_OUTSD_LINK_SE_CD").userAttr("required", "N"); 
                
    }
    
    util.Control.reset(app, "cmb_EMRG_INTRVN_OUTSD_LINK_SE_CD");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_EMRG_INTRVN_OUTSD_LINK_SE_CDSelectionChange(e) {
    var cmb_EMRG_INTRVN_OUTSD_LINK_SE_CD = e.control;
    
    // 2022-09-07 YOO.CHI.HOON 긴급구조 화면 전체 수정
    
    var vcLv1ComboVal = app.lookup("cmb_EMRG_INTRVN_ACTN_SE_CD").value;
    
    if (vcLv1ComboVal == null || vcLv1ComboVal == ""){
        
        var psTitle = "외부연계구분";
        var psMsgId = "대분류를 선택 후 분류를 선택 바랍니다.";
        
        util.Msg.alert(app, psMsgId, null, function(){
            util.Control.reset(app, "cmb_EMRG_INTRVN_OUTSD_LINK_SE_CD");
            util.Control.setFocus(app, "cmb_EMRG_INTRVN_ACTN_SE_CD");
        }, psTitle);
        return false;
    }
    
    // 긴급개입조치구분코드, 기관연계 : 02 선택, 기타(직접입력) 선택시 input 기타 입력창 vsible 처리
    var vcEmrgIntrvnOutsdLinkSeCdVal = cmb_EMRG_INTRVN_OUTSD_LINK_SE_CD.value;
    
    var grdGroupFromLot = app.lookup("grp1").getLayout();
    if (vcEmrgIntrvnOutsdLinkSeCdVal == "09") { // 기타(직접입력)
        
        grdGroupFromLot.setColumnVisible(2, true);
        util.Control.reset(app, ["ipb_OUTSD_LINK_ETC_CN"]);        
        util.Control.setFocus(app, "ipb_OUTSD_LINK_ETC_CN");
        
        app.lookup("ipb_OUTSD_LINK_ETC_CN").userAttr("required", "Y");          
                
    } else {
        
        grdGroupFromLot.setColumnVisible(2, false);
        
        app.lookup("ipb_OUTSD_LINK_ETC_CN").userAttr("required", "N");          
    }
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_CONSTT_NMClick(e) {
    var sipb_CONSTT_NM = e.control;
    
    var appid = "app/itgcms/syscmmn/popup/WorkerSingle";
    var headerTitle = "상담자 검색";
    var width = 940;
    var height = 760;
    
    var initValue   = {"LINK_UNT_TASKWK_SE_CD" : untTaskwk}    
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            var voDataSet = app.lookup("dsEmrgIntrvnDetail");
            
            voDataSet.setValue(0, "CONSTT_NO", voReturnVal.getValue("MEMBER_NO"));
            voDataSet.setValue(0, "CONSTT_NM", voReturnVal.getValue("FLNM"));
            voDataSet.setValue(0, "CONSTT_INST_NO", voReturnVal.getValue("INST_NO"));
            voDataSet.setValue(0, "CONSTT_INST_NM", voReturnVal.getValue("INST_NM"));
            
            util.Control.redraw(app, "grpContsDef2");
        }
    }, initValue);
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_CONSTT_NMClear(e){
    var sipb_CONSTT_NM = e.control;
    var voDataSet = app.lookup("dsEmrgIntrvnDetail");
    
    voDataSet.setValue(0, "CONSTT_NO", "");
    voDataSet.setValue(0, "CONSTT_NM", "");
    voDataSet.setValue(0, "CONSTT_INST_NO", "");
    voDataSet.setValue(0, "CONSTT_INST_NM", "");
    
    util.Control.redraw(app, "grpContsDef2");    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_PROBM_STTS_LCLAS_SE_CDSelectionChange(e) {
    var cmb_PROBM_STTS_LCLAS_SE_CD = e.control;
    
    var vaNewSelt = e.newSelection;
    
    // 문제상태대분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    selectProbmSection(vsNewVal, "PROBM_STTS_LCLAS_SE_CD");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_PROBM_STTS_MLSFC_SE_CDSelectionChange(e) {
    var cmb_PROBM_STTS_MLSFC_SE_CD = e.control;
    var vaNewSelt = e.newSelection;
    
    // 문제상태중분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    selectProbmSection(vsNewVal, "PROBM_STTS_MLSFC_SE_CD");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_PROBM_STTS_SCLAS_SE_CDSelectionChange(e) {
    var cmb_PROBM_STTS_SCLAS_SE_CD = e.control;
    var vaNewSelt = e.newSelection;
    
    // 문제상태소분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    selectProbmSection(vsNewVal, "PROBM_STTS_SCLAS_SE_CD");
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdEmrgIntrvnActnMatterCellClick(e){
    var grdEmrgIntrvnActnMatter = e.control;
    
    var grdCellIndx = e.cellIndex;
//    console.log(grdCellIndx);
    
    var nIdx          = util.Grid.getIndex(app, "grdEmrgIntrvnActnMatter");
    var sAtfino       = util.Grid.getCellValue(app, "grdEmrgIntrvnActnMatter", "ATFINO"         , nIdx); //첨부파일번호
    var sAtcmflClNm = "긴급개입조치사항";
    
    var initValue = { "atfino" : sAtfino, "atcmflClNm" : sAtcmflClNm };
    
    if("READ" == msCrudType){
        if("8" == grdCellIndx){
    
            if("" == sAtfino || null == sAtfino || undefined == sAtfino){
                var psTitle = "첨부파일";
                var psMsgId = "첨부된 파일이 없습니다.";
                util.Msg.alert(app, psMsgId, null, null, psTitle, null);
            }else{
                
                util.Dialog.open(app, "app/itgcms/syscmmn/popup/FileMultiPopup", "조치사항 첨부파일", 680, 340, function(e) {
                    var dialog = e.control;
            
                    if (dialog.returnValue != null) {
                        var returnValue = dialog.returnValue.atfino;
                        
                    }
                }, initValue);         
            }
        }
    }else{
        if("8" == grdCellIndx){
            util.Dialog.open(app, "app/itgcms/syscmmn/popup/FileMultiPopup", "조치사항 첨부파일", 680, 340, function(e) {
                var dialog = e.control;
        
                if (dialog.returnValue != null) {
                    var returnValue = dialog.returnValue.atfino;
                    
                    util.Grid.setCellValue(app, "grdEmrgIntrvnActnMatter", "ATFINO", returnValue, nIdx, false);
                }
            }, initValue);           
        }        
    }
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid1Insert(e){
    var comBtnGrid1 = e.control;
    
    var rowCnt = app.lookup("dsEmrgIntrvnActnMatter").getRowCount();
    
    var grdList = app.lookup("grdEmrgIntrvnActnMatter");
    var rowIdx  = grdList.getSelectedRowIndex();
    
    //조치자 기관번호, 조치자 기관명, 조치시작일자, 조치종료일자 Setting
    app.lookup("dsEmrgIntrvnActnMatter").setValue(rowIdx, "ACTN_YMD"           , vsToday);
    app.lookup("dsEmrgIntrvnActnMatter").setValue(rowIdx, "ACTN_HR"            , vsTime);
//    app.lookup("dsEmrgIntrvnActnMatter").setValue(rowIdx, "AFTFCT_ACMA_NO"     , enfsnNo);
    app.lookup("dsEmrgIntrvnActnMatter").setValue(rowIdx, "AFTFCT_ACMA_NM"     , userNm);
//    app.lookup("dsEmrgIntrvnActnMatter").setValue(rowIdx, "AFTFCT_ACMA_INST_NO", instNo);
    app.lookup("dsEmrgIntrvnActnMatter").setValue(rowIdx, "AFTFCT_ACMA_INST_NM", instNm);    
    
    setdsEmrgIntrvnActnMatterRowCnt();
    
    util.Control.setEnable  (app, true , ["grpContsDef3"]);  
    util.Control.setReadOnly(app, false, ["grpDef4"]);  
    
    util.Control.redraw(app, "grpContsDef3");
}

function setdsEmrgIntrvnActnMatterRowCnt() {

    app.lookup("comTitleList").setAppProperty("rowCount",0);
    app.lookup("comTitleList").setAppProperty("rowCount", app.lookup("dsEmrgIntrvnActnMatter").getRowCount());
}

/*
 * "대상자정보" 버튼(btnTrprInsertRead)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnTrprInsertReadClick(e){
    var btnTrprInsertRead = e.control;
    
    var voDataSet = app.lookup("dsEmrgIntrvnDetail");
    var sTrprInfoNo = voDataSet.getRowData(0).TRPR_INFO_NO;
//    console.log("대상자번호=[ " + sTrprInfoNo + "]");
        
    if(ValueUtil.isNull(sTrprInfoNo)){
        
        var psTitle = "대상자정보";
        var psMsgId = "입력된 대상자 정보가 없습니다.대 상자정보를 확인 바랍니다.";
        
        util.Msg.alert(app, psMsgId, null, function(){
            
        }, psTitle);
        return false;
    }      
    
    var detailUrl    = "app/itgcm/bizcmmns/popup/trprInqInsertPop";
    var detailTtile  = "대상자 정보"
    var type         = "READ_ONLY";  // 화면속성 설정 
    var voInitValue   = {"type" : type,
                         "TRPR_INFO_NO" : sTrprInfoNo
                        };
                                   
    util.Dialog.open(app, detailUrl, detailTtile, 1250, 900, function(e){
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (! ValueUtil.isNull(voReturnVal)){
        }
        
    }, voInitValue);       
}


/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_AFTFCT_ACMA_NMClick(e){
    var sipb_AFTFCT_ACMA_NM = e.control;
    
    var appid = "app/itgcms/syscmmn/popup/WorkerSingle";
    var headerTitle = "사후조치자 검색";
    var width = 940;
    var height = 760;
    
    var voInitValue   = {"LINK_UNT_TASKWK_SE_CD" : untTaskwk};    
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        var grdList = app.lookup("grdEmrgIntrvnActnMatter");
        var rowIdx  = grdList.getSelectedRowIndex();
        
        if (!ValueUtil.isNull(voReturnVal)) {
            var voDataSet = app.lookup("dsEmrgIntrvnDetail");

            util.Grid.setCellValue(app, "grdEmrgIntrvnActnMatter", "AFTFCT_ACMA_NO"   , voReturnVal.getValue("MEMBER_NO")   , rowIdx);
            util.Grid.setCellValue(app, "grdEmrgIntrvnActnMatter", "AFTFCT_ACMA_NM"   , voReturnVal.getValue("FLNM")        , rowIdx);
            util.Grid.setCellValue(app, "grdEmrgIntrvnActnMatter", "AFTFCT_ACMA_INST_NO", voReturnVal.getValue("INST_NO")   , rowIdx);  
            util.Grid.setCellValue(app, "grdEmrgIntrvnActnMatter", "AFTFCT_ACMA_INST_NM", voReturnVal.getValue("INST_NM")   , rowIdx);  

        util.Control.redraw(app, "grpContsDef3");
        }
        
    }, voInitValue);    
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_AFTFCT_ACMA_NMClear(e){
    var sipb_AFTFCT_ACMA_NM = e.control;
    
    var grdList = app.lookup("grdEmrgIntrvnActnMatter");
    var rowIdx  = grdList.getSelectedRowIndex();    
    
    util.Grid.setCellValue(app, "grdEmrgIntrvnActnMatter", "AFTFCT_ACMA_NO"      , null   , rowIdx);
    util.Grid.setCellValue(app, "grdEmrgIntrvnActnMatter", "AFTFCT_ACMA_NM"      , null   , rowIdx);
    util.Grid.setCellValue(app, "grdEmrgIntrvnActnMatter", "AFTFCT_ACMA_INST_NO" , null   , rowIdx);  
    util.Grid.setCellValue(app, "grdEmrgIntrvnActnMatter", "AFTFCT_ACMA_INST_NM" , null   , rowIdx);     
    
    util.Control.redraw(app, "grpContsDef3");    
}