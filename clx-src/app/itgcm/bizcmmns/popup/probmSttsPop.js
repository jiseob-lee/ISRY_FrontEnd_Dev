/************************************************
 * @파일명 : probmSttsPop.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 7. 7. 오전 10:59:46
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 청소년상태및원인분류코드 상위분류 선택시 하위 분류가 없는경우 비활성화 처리 
 * @param {Number} vsNewVal 선택한 분류콤보박스 value
 * @param {String} codeId 선택한 분류 공통코드 아이디
    PROBM_STTS_LCLAS_SE_CD 청소년상태대분류
    PROBM_STTS_MLSFC_SE_CD 청소년상태중분류
    PROBM_STTS_SCLAS_SE_CD 청소년상태소분류
    PROBM_CAS_LCLAS_SE_CD  상태원인대분류
    PROBM_CAS_SCLAS_SE_CD  상태원인소분류
 */
function selectProbmSection(vsNewVal, CodeId) {
    
    // param Null 일경우 return false
//    if (ValueUtil.isNull(vsNewVal)) return false;
    if (ValueUtil.isNull(CodeId))   return false;
    
    // 상위코드 선택여부 체크
    //comboSelectUpCmmnsCheck(CodeId);
    
    // 청소년상태대분류, 상태원인대/소분류 기타(입력 선택시)
    comboEtcValueCheck(CodeId);
    
    // 청소년상태및원인 분류 콤보박스
    var vcCmbProbmLv2 = app.lookup("cmb_PROBM_STTS_MLSFC_SE_CD");
    var vcCmbProbmLv3 = app.lookup("cmb_PROBM_STTS_SCLAS_SE_CD");
    var vcCmbProbmLv4 = app.lookup("cmb_PROBM_CAS_LCLAS_SE_CD");
    var vcCmbProbmLv5 = app.lookup("cmb_PROBM_CAS_SCLAS_SE_CD");
    
    // 청소년상태대분류
    if (CodeId == "PROBM_STTS_LCLAS_SE_CD") {
        // 대분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv2.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        vcCmbProbmLv3.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        vcCmbProbmLv4.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        vcCmbProbmLv5.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        // 대분류 변경시 하위 콤보 초기화
        vcCmbProbmLv2.putValue("");
        vcCmbProbmLv3.putValue("");
        vcCmbProbmLv4.putValue("");
        vcCmbProbmLv5.putValue("");

        // 청소년상태중분류
    } else if (CodeId == "PROBM_STTS_MLSFC_SE_CD") {
        // 중분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv3.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");

          /* 2023-01-18 필터링주석 원인의 경우는 학교중단, 가출인 경우에만 원인 선택*/
//        vcCmbProbmLv4.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
//        vcCmbProbmLv5.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        
        // 중분류 변경시 하위 콤보 초기화
        vcCmbProbmLv3.putValue("");
        vcCmbProbmLv4.putValue("");
        vcCmbProbmLv5.putValue("");

        // 청소년상태소분류
    } else if (CodeId == "PROBM_STTS_SCLAS_SE_CD") {
        // 소분류 선택에 따른 하위 콤보 값 필터링
//        vcCmbProbmLv4.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
//        vcCmbProbmLv5.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        // 소분류 변경시 하위 콤보 초기화
        vcCmbProbmLv4.putValue("");
        vcCmbProbmLv5.putValue("");

        // 상태원인대분류
    } else if (CodeId == "PROBM_CAS_LCLAS_SE_CD") {
        // 대분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv5.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        // 대분류 변경시 하위 콤보 초기화
        vcCmbProbmLv5.putValue("");
    }
    
    // 하위분류 콤보박스 rowCount 개수 확인
    var rowCnt = [vcCmbProbmLv2.getItemCount(), vcCmbProbmLv3.getItemCount(), vcCmbProbmLv4.getItemCount(), vcCmbProbmLv5.getItemCount()];
    rowCnt.forEach(function(rowCnt, idx) {
        //console.log("rowCnt=[" + idx + "] = " + rowCnt + "");
        
        // 하위분류가 유무 여부 체크
        if (rowCnt  == 1) {
            /* 하위분류 없음 */
            switch (idx) {
                case 0:
                    util.Control.setEnable(app, false, "cmb_PROBM_STTS_MLSFC_SE_CD");
                    break;
                case 1:
                    util.Control.setEnable(app, false, "cmb_PROBM_STTS_SCLAS_SE_CD");
                    break;
                case 2:
                    util.Control.setEnable(app, false, "cmb_PROBM_CAS_LCLAS_SE_CD");
                    break;
                case 3:
                    util.Control.setEnable(app, false, "cmb_PROBM_CAS_SCLAS_SE_CD");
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
                case 2:
                    util.Control.setEnable(app, true, "cmb_PROBM_CAS_LCLAS_SE_CD");
                    break;
                case 3:
                    util.Control.setEnable(app, true, "cmb_PROBM_CAS_SCLAS_SE_CD");
                    break;
            }
        }
    });
}

/**
 * 하위분류 미선택 후 호출화면으로 돌아가기 위해 선택 누를시 미선택 하위분류 체크 Alert
 */
function comboSelectCheck(){
    
    /* 2022-12-19 공통코드 삭제 or 미지원 저장 불가*/
    var vcCmbList = AppUtil.getComponentList(app, "grpData", "combobox");
    for (var idx = 0; idx < vcCmbList.length; idx++){
        
        var vcCmbId    = vcCmbList[idx].id;
        var vcCmbCtrol = app.lookup(vcCmbId);
        
        var cmbFbl  = vcCmbCtrol.fieldLabel;
        var cmbText = vcCmbCtrol.text;
        
         if(cmbText.indexOf("삭제") > -1 || cmbText.indexOf("미지원") > -1){
             var psTitle = "미지원 코드";
             var psMsgId = cmbFbl + "(" + cmbText + " " + "지원하지 않는 코드입니다." + ")";
             
             util.Msg.alert(app, psMsgId, null, function(){}, psTitle);
             return false;
         }
    }      
    
    var vcGrdFomLot = app.lookup("grpProbm").getLayout();      
    var bolInputEtc = vcGrdFomLot.isRowVisible(3);        // 상태원인기타 입력 input 가시성 여부    
    var vcEctVal    = app.lookup("dmSelectCodes").getValue("PROBM_CAS_ETC_CN");
    var dmProbmCodes = app.lookup("dmSelectCodes").getDatas();
    
    // 청소년상태및원인 분류 콤보박스
    var vcCmbProbmLv1 = app.lookup("cmb_PROBM_STTS_LCLAS_SE_CD");
    var vcCmbProbmLv2 = app.lookup("cmb_PROBM_STTS_MLSFC_SE_CD");
    var vcCmbProbmLv3 = app.lookup("cmb_PROBM_STTS_SCLAS_SE_CD");
    var vcCmbProbmLv4 = app.lookup("cmb_PROBM_CAS_LCLAS_SE_CD");
    var vcCmbProbmLv5 = app.lookup("cmb_PROBM_CAS_SCLAS_SE_CD");
    
    var vcIpbProbmCasEtcCn = app.lookup("ipb_PROBM_CAS_ETC_CN");

    if (vcCmbProbmLv1.enabled == true && vcCmbProbmLv1.value == "" || vcCmbProbmLv1.value == null) {
        util.Msg.alert(app, "청소년상태대분류를 선택 바랍니다.", null, function() {
                util.Control.setFocus(app, "cmb_PROBM_STTS_MLSFC_SE_CD");
        }, "청소년상태대분류구분");
    } else if (vcCmbProbmLv2.enabled == true && vcCmbProbmLv2.value == "" || vcCmbProbmLv2.value == null) {
        util.Msg.alert(app, "청소년상태중분류를 선택 바랍니다.", null, function() {
                util.Control.setFocus(app, "cmb_PROBM_STTS_MLSFC_SE_CD");
        }, "청소년상태중분류구분");
    } else if(vcCmbProbmLv3.enabled == true && vcCmbProbmLv3.value == "" || vcCmbProbmLv4.value == null) {
        util.Msg.alert(app, "청소년상태소분류를 선택 바랍니다.", null, function() {
            util.Control.setFocus(app, "cmb_PROBM_STTS_SCLAS_SE_CD");
        }, "청소년상태소분류구분");
    } else if(vcCmbProbmLv4.enabled == true  && vcCmbProbmLv4.value == "" || vcCmbProbmLv4.value == null) {
        util.Msg.alert(app, "상태원인대분류를 선택 바랍니다.", null, function() {
            util.Control.setFocus(app, "cmb_PROBM_CAS_LCLAS_SE_CD");
        }, "상태원인대분류구분");
    } else if(vcCmbProbmLv5.enabled == true  && vcCmbProbmLv5.value == "" || vcCmbProbmLv5.value == null) {
        util.Msg.alert(app, "상태원인소분류를 선택 바랍니다.", null, function() {
            util.Control.setFocus(app, "cmb_PROBM_CAS_SCLAS_SE_CD");
        }, "상태원인소분류구분");
    } 
    /* 2022.10.07 수정 */
    //else if(bolInputEtc){
    else if(bolInputEtc && ValueUtil.isNull(vcIpbProbmCasEtcCn.value)){
        util.Msg.alert(app, "상태원인 기타내용을 입력 바랍니다.", null, function() {
            util.Control.setFocus(app, vcIpbProbmCasEtcCn.id);
        }, "상태원인기타");             
    } else {
        app.close(dmProbmCodes);
    }
}

/**
 * 팝업화면 최초 로드 후 전체 분류 콤보박스 enable = false 상태에서 상위코드 미선택 후 하위분류 선택시 Alert
 * @param {String} CodeId 각 분류 콤보박스의 공통코드 컬럼아이디 
 */
//function comboSelectUpCmmnsCheck(CodeId){
//    
//    // 청소년상태및원인 분류 콤보박스
//    var vcCmbProbmLv1 = app.lookup("cmb_PROBM_STTS_LCLAS_SE_CD");
//    var vcCmbProbmLv2 = app.lookup("cmb_PROBM_STTS_MLSFC_SE_CD");
//    var vcCmbProbmLv3 = app.lookup("cmb_PROBM_STTS_SCLAS_SE_CD");
//    var vcCmbProbmLv4 = app.lookup("cmb_PROBM_CAS_LCLAS_SE_CD");
//    
//    var psTitle = "대분류 선택 안내";
//    var psMsgId = "대분류를 선택 후 선택 하시기 바랍니다.";
//    
//        console.log("CodeId=[" + CodeId + "]");
//    // 청소년상태중분류코드
//    if(CodeId == "PROBM_STTS_MLSFC_SE_CD" && ! ValueUtil.isNull(vcCmbProbmLv1.value)){
//        util.Msg.alert(app, psMsgId, null, function(){
//            
//            util.Control.setFocus(app, "cmb_PROBM_STTS_LCLAS_SE_CD");
//            util.Control.reset(app, "cmb_PROBM_STTS_MLSFC_SE_CD");
//        }, psTitle);
//        return false;
//    }else if(CodeId == "PROBM_STTS_SCLAS_SE_CD" && ! ValueUtil.isNull(vcCmbProbmLv2.value)){
//        util.Msg.alert(app, psMsgId, null, function(){}, psTitle);
//        return false;
//    }else if(CodeId == "PROBM_CAS_LCLAS_SE_CD" && ! ValueUtil.isNull(vcCmbProbmLv3.value)){
//        util.Msg.alert(app, psMsgId, null, function(){}, psTitle);
//        return false;
//    }else if(CodeId == "PROBM_CAS_SCLAS_SE_CD" && ! ValueUtil.isNull(vcCmbProbmLv4.value)){
//        util.Msg.alert(app, psMsgId, null, function(){}, psTitle);
//        return false;
//    }
//}

function comboEtcValueCheck(CodeId) {
    
    if (ValueUtil.isNull(CodeId)) return false;
    
    var vcGrdProbmFormLot  = app.lookup("grpProbm").getLayout(); // 프리폼 레이아웃
    var dmProbmSttsCasCode = app.lookup("dmSelectCodes");        // dataMap
    
    var vcCmbLv1Val = dmProbmSttsCasCode.getValue("PROBM_STTS_LCLAS_SE_CD");
    var vcCmbLv2Val = dmProbmSttsCasCode.getValue("PROBM_STTS_MLSFC_SE_CD");
    var vcCmbLv3Val = dmProbmSttsCasCode.getValue("PROBM_STTS_SCLAS_SE_CD");
    var vcCmbLv4Val = dmProbmSttsCasCode.getValue("PROBM_CAS_LCLAS_SE_CD");
    var vcCmbLv5Val = dmProbmSttsCasCode.getValue("PROBM_CAS_SCLAS_SE_CD");
    
    var dsProbmSttsLclasSeCd = app.lookup("dsPROBM_STTS_LCLAS_SE_CD");
    var dsProbmSttsMlsfcSeCd = app.lookup("dsPROBM_STTS_MLSFC_SE_CD");
    var dsProbmSttsSclasSeCd = app.lookup("dsPROBM_STTS_SCLAS_SE_CD");
    var dsProbmCasLclasSeCd  = app.lookup("dsPROBM_CAS_LCLAS_SE_CD");
    var dsProbmCasSclasSdCd  = app.lookup("dsPROBM_CAS_SCLAS_SE_CD");
    
    switch (CodeId) {
        
        case "PROBM_STTS_LCLAS_SE_CD": // 청소년상태대분류
            var arrCmbLv1Val    = [];
            var arrCmbLv1EtcVal = [];
            
            dsProbmSttsLclasSeCd.getRowDataRanged().forEach(function(dsProbmSttsLclasSeCd, idx) {
                
                var valueNm = dsProbmSttsLclasSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value   = dsProbmSttsLclasSeCd.CMMNS_CD_VALUE;
                if (valueNm == "기타") {
                    arrCmbLv1EtcVal.push(value);
                } else {
                    arrCmbLv1Val.push(value);
                }
            });
            
            for (var i = 0; i < arrCmbLv1Val.length; i++) {
                if (arrCmbLv1EtcVal[i] == vcCmbLv1Val) {
                    vcGrdProbmFormLot.setRowVisible(3, true);
                    util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
                } else if (arrCmbLv1Val[i] == vcCmbLv1Val) {
                    util.Control.reset(app, "ipb_PROBM_CAS_ETC_CN");
                    vcGrdProbmFormLot.setRowVisible(3, false);
                }
            }            
            break;

        case "PROBM_STTS_MLSFC_SE_CD": // 청소년상태중분류
            var arrCmbLv2Val    = [];
            var arrCmbLv2EtcVal = [];
            
            dsProbmSttsMlsfcSeCd.getRowDataRanged().forEach(function(dsProbmSttsMlsfcSeCd, idx) {
                var valueNm = dsProbmSttsMlsfcSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value   = dsProbmSttsMlsfcSeCd.CMMNS_CD_VALUE;
                
                // 기타 다건일 경우
                if (valueNm == "기타") {
                    arrCmbLv2EtcVal.push(value);
                } else {
                    arrCmbLv2Val.push(value);
                }
            });
            
            for (var i = 0; i < arrCmbLv2Val.length; i++) {
                if (arrCmbLv2EtcVal[i] == vcCmbLv2Val) {
                    vcGrdProbmFormLot.setRowVisible(3, true);
                    util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
                } else if (arrCmbLv2Val[i] == vcCmbLv2Val) {
                    util.Control.reset(app, "ipb_PROBM_CAS_ETC_CN");
                    vcGrdProbmFormLot.setRowVisible(3, false);
                }
            }
            break;

        case "PROBM_STTS_SCLAS_SE_CD": // 청소년상태소분류
            var arrCmbLv3Val    = [];
            var arrCmbLv3EtcVal = [];
            
            dsProbmSttsSclasSeCd.getRowDataRanged().forEach(function(dsProbmSttsSclasSeCd, idx) {
                
                var valueNm = dsProbmSttsSclasSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value   = dsProbmSttsSclasSeCd.CMMNS_CD_VALUE;
                
                if (valueNm == "기타") {
                    arrCmbLv3EtcVal.push(value);
                } else {
                    arrCmbLv3Val.push(value);
                }
            });
            
            for (var i = 0; i < arrCmbLv3Val.length; i++) {
                if (arrCmbLv3EtcVal[i] == vcCmbLv3Val) {
                    vcGrdProbmFormLot.setRowVisible(3, true);
                    util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
                } else if (arrCmbLv3Val[i] == vcCmbLv3Val) {
                    util.Control.reset(app, "ipb_PROBM_CAS_ETC_CN");
                    vcGrdProbmFormLot.setRowVisible(3, false);
                }
            }
            break;

        case "PROBM_CAS_LCLAS_SE_CD": // 상태원인대분류
            var arrCmbLv4Val    = [];
            var arrCmbLv4EtcVal = [];
            
            dsProbmCasLclasSeCd.getRowDataRanged().forEach(function(dsProbmCasLclasSeCd, idx) {
                
                var valueNm = dsProbmCasLclasSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value   = dsProbmCasLclasSeCd.CMMNS_CD_VALUE;
                
                if (valueNm == "기타") {
                    arrCmbLv4EtcVal.push(value);
                } else {
                    arrCmbLv4Val.push(value);
                }
            });
            
            for (var i = 0; i < arrCmbLv4Val.length; i++) {
                if (arrCmbLv4EtcVal[i] == vcCmbLv4Val) {
                    vcGrdProbmFormLot.setRowVisible(3, true);
                    util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
                } else if (arrCmbLv4Val[i] == vcCmbLv4Val) {
                    util.Control.reset(app, "ipb_PROBM_CAS_ETC_CN");
                    vcGrdProbmFormLot.setRowVisible(3, false);
                }
            }
            break;

        case "PROBM_CAS_SCLAS_SE_CD": // 상태원인소분류
            var arrCmbLv5Val    = [];
            var arrCmbLv5EtcVal = [];

            dsProbmCasSclasSdCd.getRowDataRanged().forEach(function(dsProbmCasSclasSdCd, idx) {

                var valueNm = dsProbmCasSclasSdCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value   = dsProbmCasSclasSdCd.CMMNS_CD_VALUE;

                if (valueNm == "기타") {
                    arrCmbLv5EtcVal.push(value);
                } else {
                    arrCmbLv5Val.push(value);
                }
            });
            
            for (var i = 0; i < arrCmbLv5Val.length; i++) {
                if (arrCmbLv5EtcVal[i] == vcCmbLv5Val) {
                    vcGrdProbmFormLot.setRowVisible(3, true);
                    util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
                } else if (arrCmbLv5Val[i] == vcCmbLv5Val) {
                    util.Control.reset(app, "ipb_PROBM_CAS_ETC_CN");
                    vcGrdProbmFormLot.setRowVisible(3, false);
                }
            }
            break;
            
        default : 
            break;
    }
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");

    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        
    });
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 문제상대분류_대분류
 */
function onCmb_PROBM_STTS_LCLAS_SE_CDSelectionChange(e){
    
    var cmb_PROBM_STTS_LCLAS_SE_CD = e.control;
    var vaNewSelt = e.newSelection;
    
    // 청소년상태대분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    selectProbmSection(vsNewVal, "PROBM_STTS_LCLAS_SE_CD");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 문제상대분류_중분류
 */
function onCmb_PROBM_STTS_MLSFC_SE_CDSelectionChange(e){
    
    var cmb_PROBM_STTS_MLSFC_SE_CD = e.control;
    var vaNewSelt = e.newSelection;
    
    // 청소년상태중분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vsNewVal = vaNewSelt[0].value;
    selectProbmSection(vsNewVal, "PROBM_STTS_MLSFC_SE_CD");    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 문제상대분류_소분류
 */
function onCmb_PROBM_STTS_SCLAS_SE_CDSelectionChange(e){
    
    var cmb_PROBM_STTS_SCLAS_SE_CD = e.control;
    var vaNewSelt = e.newSelection;

    // 청소년상태소분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vsNewVal = vaNewSelt[0].value;
    selectProbmSection(vsNewVal, "PROBM_STTS_SCLAS_SE_CD");    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 상태원인분류_대분류
 */
function onCmb_PROBM_CAS_LCLAS_SE_CDSelectionChange(e){

    var cmb_PROBM_CAS_LCLAS_SE_CD = e.control;

    // 상태원인대분류
    var vaNewSelt = e.newSelection;

    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vsNewVal = vaNewSelt[0].value;
    selectProbmSection(vsNewVal, "PROBM_CAS_LCLAS_SE_CD");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 상태원인분류_소분류
 */
function onCmb_PROBM_CAS_SCLAS_SE_CDSelectionChange(e){

    var cmb_PROBM_CAS_SCLAS_SE_CD = e.control;

    // 상태원인 소분류
    var vaNewSelt = e.newSelection;

    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vsNewVal = vaNewSelt[0].value;
    selectProbmSection(vsNewVal, "PROBM_CAS_SCLAS_SE_CD");
}

/*
 * "선택" 버튼(btnSelect)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSelectClick(e){

    var btnSelect = e.control;

    comboSelectCheck();
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){

    var btnClose = e.control;

    app.close();
}

/*
 * "전체목록" 버튼(btnDscsnUneart)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDscsnUneartClick(e){

    var btnDscsnUneart = e.control;

    util.Dialog.open(app, "app/itgcm/bizcmmns/popup/probmSttsInqPop", "청소년상태 및 원인 조회", 1400, 760, function(e) {

        //콜백함수
        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            var dmSelectCodes = app.lookup("dmSelectCodes");

            dmSelectCodes.setValue("PROBM_STTS_LCLAS_SE_CD", voReturnVal["PROBM_STTS_LCLAS_SE_CD"]);
            selectProbmSection(voReturnVal["PROBM_STTS_LCLAS_SE_CD"], "PROBM_STTS_LCLAS_SE_CD");

            dmSelectCodes.setValue("PROBM_STTS_MLSFC_SE_CD", voReturnVal["PROBM_STTS_MLSFC_SE_CD"]);
            selectProbmSection(voReturnVal["PROBM_STTS_MLSFC_SE_CD"], "PROBM_STTS_MLSFC_SE_CD");

            dmSelectCodes.setValue("PROBM_STTS_SCLAS_SE_CD", voReturnVal["PROBM_STTS_SCLAS_SE_CD"]);
            selectProbmSection(voReturnVal["PROBM_STTS_SCLAS_SE_CD"], "PROBM_STTS_SCLAS_SE_CD");

            dmSelectCodes.setValue("PROBM_CAS_LCLAS_SE_CD" , voReturnVal["PROBM_CAS_LCLAS_SE_CD"]);
            selectProbmSection(voReturnVal["PROBM_CAS_LCLAS_SE_CD"], "PROBM_CAS_LCLAS_SE_CD");

            dmSelectCodes.setValue("PROBM_CAS_SCLAS_SE_CD" , voReturnVal["PROBM_CAS_SCLAS_SE_CD"]);
            selectProbmSection(voReturnVal["PROBM_CAS_SCLAS_SE_CD"], "PROBM_CAS_SCLAS_SE_CD");

            util.Control.redraw(app, "grpData");
        }        
    });
}
