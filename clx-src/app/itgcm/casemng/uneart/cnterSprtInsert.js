/************************************************
 * @파일명 : linkTrprRqst.js
 * @프로그램명 :  
 * @작성자 : TaesooSong
 * @작성일자: 2022. 7. 28. 오후 1:37:23
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); 
var initValueType = "";
var userNm        = util.Auth.getUserInfo(app, "USER_NM");                  // 사용자명
var enfsnNo        = util.Auth.getUserInfo(app, "ENFSN_NO");                  // 종사자번호
var instNo        = util.Auth.getUserInfo(app, "INST_NO");                  // 사용자 기관번호
var instNm        = util.Auth.getUserInfo(app, "INST_NM");                  // 사용자 기관번호
var ssgCnterSprtNo = "";
var groupAuthrtSeCd = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");       // 권한그룹코드

var rtnVal;
//=================================================================================
// [Function]
//=================================================================================

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function fn_setDtlCrud(psType) {
    initValueType = psType;
    if (psType == "READ") {
        util.Control.setReadOnly(app, true, ["grp1"]);
        //util.Control.setVisible(app, true , ["btnUpdate"]);        // 수정
        util.Control.setVisible(app, false , ["btnSelect", "btnRestore"]);
        
        // 2023.04.11 담당자, 기관의 총괄, 기관 담당자가 수정 권한 있음
        var dmCnterSprt = app.lookup("dmCnterSprt");
        var modyYn = false;
        if(dmCnterSprt.getValue("PIC_NO") == enfsnNo){ // 담당자
            modyYn = true;
        } else {
            if(dmCnterSprt.getValue("PIC_INST_NO") == instNo){ // 담당기관과 로그인사용자의 기관이 같음
                if(groupAuthrtSeCd == "310" || groupAuthrtSeCd == "320"){ // 총괄 또는 기관담당자
                    modyYn = true;
                }
            }
        }
        
        if(modyYn){
            util.Control.setVisible(app, true , ["btnUpdate"]);
        } else {
            util.Control.setVisible(app, false , ["btnUpdate"]);
        }
    } else {
        util.Control.setReadOnly(app, false, ["grp1"]);
        if (psType == "CREATE") {
            util.Control.setVisible(app, true , ["btnSelect"]);
            util.Control.setVisible(app, false , ["btnUpdate", "btnRestore"]);
        } else if (psType == "UPDATE") {
            util.Control.setVisible(app, true , ["btnSelect", "btnRestore"]);            // 저장, 취소
            util.Control.setVisible(app, false , ["btnUpdate"]);
        }
    }
    util.Control.redraw(app, "grp1");
    util.Control.redraw(app, "grpFltBtns");
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    initValueType = app.getAppProperty("type");
    var cmnsinglefileupload = app.lookup("cmnsinglefileupload");
    var dmCnterSprt = app.lookup("dmCnterSprt");
    
    /* 2023-05-08 응용3팀 실행서비스 사업분류 목록 visible false */
    if(untTaskwk == "U07" || untTaskwk == "U08" || untTaskwk == "U09" || untTaskwk == "U10"){                          
        util.Control.setVisible (app, false , "grpExcnSrvcBizClList");
    } else {
        /* 2023-05-08 응용3팀외 실행서비스 사업분류 목록 visible true */
        util.Control.setVisible (app, true , "grpExcnSrvcBizClList");
        
        util.Control.redraw(app, "grpExcnSrvcBizClList");
    }
    
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
            if(initValueType == "READ"){
                // 목록에서 넘어온 데이터
                var initData = app.getAppProperty("data");
                ssgCnterSprtNo = initData["SGG_CNTER_SPRT_NO"];
                app.lookup("dmParam").setValue("SGG_CNTER_SPRT_NO", ssgCnterSprtNo);
                dmCnterSprt.setValue("SGG_CNTER_SPRT_NO", ssgCnterSprtNo);
                dmCnterSprt.setValue("UNT_TASKWK_SE_CD", initData["UNT_TASKWK_SE_CD"]);
                dmCnterSprt.setValue("SPRT_BGNG_YMD", initData["SPRT_BGNG_YMD"]);
                dmCnterSprt.setValue("SPRT_END_YMD", initData["SPRT_END_YMD"]);
                dmCnterSprt.setValue("SPRT_BGNG_HR", initData["SPRT_BGNG_HR"]);
                dmCnterSprt.setValue("SPRT_END_HR", initData["SPRT_END_HR"]);
                dmCnterSprt.setValue("PLACE_NM", initData["PLACE_NM"]);
                dmCnterSprt.setValue("PIC_NO", initData["PIC_NO"]);
                dmCnterSprt.setValue("PIC_NM", initData["PIC_NM"]);
                dmCnterSprt.setValue("SRVC_PVSN_MTHD_SE_CD", initData["SRVC_PVSN_MTHD_SE_CD"]);
                dmCnterSprt.setValue("SGG_CNTER_SPRT_SE_CD", initData["SGG_CNTER_SPRT_SE_CD"]);
                dmCnterSprt.setValue("SPRT_CNTER_CUNT", initData["SPRT_CNTER_CUNT"]);
                dmCnterSprt.setValue("SPRT_NOPE", initData["SPRT_NOPE"]);
                dmCnterSprt.setValue("SPRT_TTL_NM", initData["SPRT_TTL_NM"]);
                dmCnterSprt.setValue("SPRT_CN", initData["SPRT_CN"]);
                dmCnterSprt.setValue("PIC_INST_NO", initData["PIC_INST_NO"]);
                dmCnterSprt.setValue("PIC_INST_NM", initData["PIC_INST_NM"]);
                dmCnterSprt.setValue("ATFINO", initData["ATFINO"]);
                
                if("" != initData["ATFINO"] || undefined != initData["ATFINO"]) {
                    cmnsinglefileupload.setAppProperty("atfino", initData["ATFINO"]);
                    cmnsinglefileupload.setAppProperty("atcmflClNm", "0");
                    cmnsinglefileupload.callAppMethod("getFiles");
                } else {
                    cmnsinglefileupload.setAppProperty("atfino", "");
                    cmnsinglefileupload.setAppProperty("atcmflClNm", "0");
                    cmnsinglefileupload.callAppMethod("getFiles");
                }
                doBizList(); // 사업목록 조회
            } else {
                dmCnterSprt.setValue("UNT_TASKWK_SE_CD", untTaskwk);
                dmCnterSprt.setValue("PIC_NO", enfsnNo);
                dmCnterSprt.setValue("PIC_NM", userNm);
                dmCnterSprt.setValue("PIC_INST_NO", instNo);
                dmCnterSprt.setValue("PIC_INST_NM", instNm);
            }
            fn_setDtlCrud(initValueType);
//            getRegionInst(); // 시도, 시군구, 기관 목록 조회
            
            getUnitSystemRegionInst();
            
        }
    });
}

// 시군구센터지원별서비스사업 조회
function doBizList() {
    util.Submit.send(app, "subBizReg", function(pbSuccess) {
        if (pbSuccess) {
            doCnstnCnterList(); // 실적컨설팅센터 조회
        }
    });
}

// 실적컨설팅센터 조회
function doCnstnCnterList() {
    util.Submit.send(app, "subCnstnCnter", function(pbSuccess) {
        if (pbSuccess) {

        }
    });
}

function getRegionInst(){
    app.lookup("dmParam").setValue("UNT_TASKWK_SE_CD", untTaskwk);
    /* 시도, 시군구, 기관 목록 조회 */
    util.Submit.send(app, "subRegionInst", function(pbSuccess) {
        if (pbSuccess) {
            
        }
    });
    util.Control.redraw(app, "grp1");
    util.Control.redraw(app, "grpFltBtns");
}


function getUnitSystemRegionInst(){
    
    /* 시도, 시군구, 기관 목록 조회 */
    var dmListParam = app.lookup("dmListParam");
    dmListParam.clear();
    dmListParam.setValue("unitTaskWork", untTaskwk);    /* 단위시스템*/
    
    util.Submit.send(app, "subUnitSystemOrganization", function(pbSuccess) {
        if (pbSuccess) {
            
            var dsOrganization = app.lookup("dsOrganization");
            dsOrganization.clearFilter();
            
            var dsOrgRegionSido = app.lookup("dsOrgRegionSido");
            var dsOrgRegionSgg = app.lookup("dsOrgRegionSgg");
            var dsOrgRegion = app.lookup("dsOrgRegion");
            
            dsOrgRegionSido.clear();
            dsOrgRegionSgg.clear();
            
            var rowDatas = dsOrgRegion.getRowDataRanged();
            var arrTmp = new Array();
            for (var i = 0; i < rowDatas.length; i++) {
                if (arrTmp.indexOf(rowDatas[i]["ENG_CTPV_NM"]) == -1) {
                    var newRowData = {
                        "CTPV_NM": rowDatas[i]["CTPV_NM"],
                        "ENG_CTPV_NM": rowDatas[i]["ENG_CTPV_NM"],
                        "SGG_CD": rowDatas[i]["SGG_CD"].substring(0, 2)
                    };
                    dsOrgRegionSido.pushRowData(newRowData);
                    dsOrgRegionSido.commit();
                    arrTmp.push(rowDatas[i]["ENG_CTPV_NM"]);
                }
                
                
                if (arrTmp.indexOf(rowDatas[i]["SGG_CD"]) == -1){
                    var newRowData1 = {
                        "SGG_CD": rowDatas[i]["SGG_CD"],
                        "ENG_CTPV_NM": rowDatas[i]["ENG_CTPV_NM"],                        
                        "SGG_NM": (rowDatas[i]["SGG_NM"] == "*" ? "세종특별자치시": rowDatas[i]["SGG_NM"])
                    };
                    dsOrgRegionSgg.pushRowData(newRowData1);
                    dsOrgRegionSgg.commit();
                    arrTmp.push(rowDatas[i]["SGG_CD"]);
                }                
            }
            
            var instNmCondition = '';
            if(untTaskwk == 'U01'){
                /* 2023-02-16 YOO.CHI.HOON filter 추가 전용가입라디오 단위들 제거*/
                instNmCondition = '(getValue("INST_NM") != "여성가족부") && (getValue("INST_NM") != "한국청소년상담복지개발원") && (getValue("INST_NM").indexOf("경찰청") < 0 ) && (getValue("INST_NM").indexOf("경찰서") < 0 )';
                dsOrganization.setFilter(instNmCondition);
            }else if(untTaskwk == 'U03'){
                instNmCondition = '(getValue("INST_NM").indexOf("교육부") < 0 ) && (getValue("INST_NM").indexOf("교육청") < 0 )';
                dsOrganization.setFilter(instNmCondition);
            }
            
        }
    });
    util.Control.redraw(app, "grp1");
    util.Control.redraw(app, "grpFltBtns");
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
     /** @type cpr.controls.MDIFolder */
    var mdiCn = app.getRootAppInstance().lookup("mdiCn");
    var appId = app.id;
    if (appId.indexOf("$") > -1) {
        appId = appId.substring(0, appId.lastIndexOf("$"));
    }
    var vcFindItem = mdiCn.findItemWithAppID(appId);
    mdiCn.close(vcFindItem);
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
    var btnUpdate = e.control;
    
    fn_setDtlCrud("UPDATE");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    fn_setDtlCrud("READ");    
    
}

/*
 * "삭제" 버튼(btnDel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDelClick(e){
    var btnDel = e.control;
    util.Msg.confirm(app, "삭제 하시겠습니까?", null, function(){
        util.Submit.send(app, "subDel", function(pbSuccess) {
            onBtnCloseClick();
        });
    });
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb1Click(e){
    var sipb1 = e.control;
    
    var selIdx = app.lookup("grdBizReg").getSelectedRowIndex();

    if(initValueType == "CREATE" || initValueType == "UPDATE"){

        //사업등록TAB 실행사업명 검색팝업 호출
        util.Dialog.open(app, "app/itgcm/bizcmmns/popup/srvcExcnBizListPop", "실행사업 조회", 1280, 700, function(e) {

            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;            

            if(!ValueUtil.isNull(voReturnVal)){
                var dsBizReg = app.lookup("dsBizReg");

                for(var i=0; i<dsBizReg.getRowCount(); i++) {
                    var srvcExcnBizNo = dsBizReg.getValue(i, "SRVC_EXCN_BIZ_NO");
                    if(srvcExcnBizNo == voReturnVal["SRVC_EXCN_BIZ_NO"]) {
                        util.Msg.alert(app, "해당 실행사업이 존재합니다.\n다시 선택해주십시요.");
                        return;
                    }
                }
                //리턴값 설정
                dsBizReg.setValue(selIdx, "SRVC_BIZ_NO"         , voReturnVal["SRVC_BIZ_NO"]);      //서비스사업번호
                dsBizReg.setValue(selIdx, "SRVC_BIZ_NM"         , voReturnVal["SRVC_BIZ_NM"]);      //서비스사업명
                dsBizReg.setValue(selIdx, "BIZ_YR"              , voReturnVal["BIZ_YR"]);           //사업연도
                dsBizReg.setValue(selIdx, "BIZ_CL_SE_CD"        , voReturnVal["BIZ_CL_SE_CD"]);     //사업분류구분코드
                dsBizReg.setValue(selIdx, "SRVC_EXCN_BIZ_NO", voReturnVal["SRVC_EXCN_BIZ_NO"]); //실행사업번호
                dsBizReg.setValue(selIdx, "SRVC_EXCN_BIZ_NM", voReturnVal["SRVC_EXCN_BIZ_NM"]); //실행사업명
                dsBizReg.setValue(selIdx, "BIZ_BGNG_YMD"        , voReturnVal["BIZ_BGNG_YMD"]);     //사업시작일자
                dsBizReg.setValue(selIdx, "BIZ_END_YMD"         , voReturnVal["BIZ_END_YMD"]);      //사업종료일자

                util.Control.redraw(app, "grpContsDef");                
            }            
        });
    }
}

/*
 * "저장" 버튼(btnSelect)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSelectClick2(e){
    var validationChk = chkVal();
    
    if(validationChk){
        var vcfld = app.lookup("cmnsinglefileupload");
        vcfld.send(doSave);
    }
    
}

function doSave() {
    var vcfld = app.lookup("cmnsinglefileupload");
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess) {
            util.Msg.alert(app, "저장 되었습니다.");
            fn_setDtlCrud("READ");
            doBizList();
        }
    });
}

// validation 체크
function chkVal(){
    var dmCnterSprt = app.lookup("dmCnterSprt");
    
    if(ValueUtil.isNull(dmCnterSprt.getValue("SGG_CNTER_SPRT_SE_CD"))){
        util.Msg.alert(app, "지원구분을 선택해 주세요.");
        return false;
    }
    
    if(ValueUtil.isNull(dmCnterSprt.getValue("SPRT_BGNG_YMD")) || ValueUtil.isNull(dmCnterSprt.getValue("SPRT_END_YMD"))){
        util.Msg.alert(app, "지원기간을 입력해 주세요.");
        return false;
    }
    
    if(!ValueUtil.isNull(dmCnterSprt.getValue("SPRT_BGNG_HR")) || !ValueUtil.isNull(dmCnterSprt.getValue("SPRT_END_HR"))){
        var sprtBgngHr = dmCnterSprt.getValue("SPRT_BGNG_HR");
        var sprtEndHr = dmCnterSprt.getValue("SPRT_END_HR");
        var bgngHH = sprtBgngHr.substr(0,2);
        var bgngMI = sprtBgngHr.substr(2,2);
        var endHH = sprtEndHr.substr(0,2);
        var endMI = sprtEndHr.substr(2,2);
        if(ValueUtil.isNull(bgngHH) || ValueUtil.isNull(bgngMI) || ValueUtil.isNull(endHH) || ValueUtil.isNull(endMI)){
            util.Msg.alert(app, "지원시간의 시간형식이 맞지 않습니다.");
            return false;
        }
        if(bgngHH >= 24 || bgngMI >= 60 || endHH >= 24 || endMI >= 60){
            util.Msg.alert(app, "지원시간의 시간형식이 맞지 않습니다.");
            return false;
        }
        if(sprtBgngHr >= sprtEndHr){
            util.Msg.alert(app, "지원시간의 시작시간은\n종료시간 전이어야 합니다.");
            return false;
        }
    }
    
    if(ValueUtil.isNull(dmCnterSprt.getValue("SRVC_PVSN_MTHD_SE_CD"))){
        util.Msg.alert(app, "제공방식을 선택해 주세요.");
        return false;
    }
    
    if(ValueUtil.isNull(dmCnterSprt.getValue("SPRT_TTL_NM"))){
        util.Msg.alert(app, "지원제목을 선택해 주세요.");
        return false;
    }
    
    var dsBizReg = app.lookup("dsBizReg");
    if(dsBizReg.getRowCount() > 0){
        for(var i = 0; i < dsBizReg.getRowCount(); i++){
            if(ValueUtil.isNull(dsBizReg.getValue(i, "SRVC_EXCN_BIZ_NO"))){
                util.Msg.alert(app, "사업등록 목록의 실행사업명을 선택해 주세요.");
                return false;
            }
        }
    }
    
    var dsCnterSprtInst = app.lookup("dsCnterSprtInst");
    if(dsCnterSprtInst.getRowCount() > 0){
        for(var i = 0; i < dsCnterSprtInst.getRowCount(); i++){
            if(ValueUtil.isNull(dsCnterSprtInst.getValue(i, "CNSTN_CNTER_INST_NO"))){
                util.Msg.alert(app, "컨설팅 센터의 센터명을 선택해 주세요.");
                return false;
            }
        }
    }
    
    var dsExcnSrvcBizClList = app.lookup("dsExcnSrvcBizClList");
    if(dsExcnSrvcBizClList.getRowCount() > 0){
        for(var i = 0; i < dsExcnSrvcBizClList.getRowCount(); i++){
            if(ValueUtil.isNull(dsExcnSrvcBizClList.getValue(i, "EXCN_SRVC_DETAIA_BIZ_NO"))){
                util.Msg.alert(app, "실행서비스 사업분류 목록의\n실행사업명을 선택해 주세요.");
                return false;
            }
        }
    }
    
    return true;
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e){
    var cmb1 = e.control;
    var cmb2 = app.lookup("cmb2");
    var cmb3 = app.lookup("cmb5");
    cmb2.value = "";
    cmb3.value = "";
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e){
    var cmb2 = e.control;
    var cmb3 = app.lookup("cmb5");
    cmb3.value = "";
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb2Click(e){
    var sipb2 = e.control;
    
    var initValue = {};
    
    var dsOrgSido    = app.lookup("dsOrgRegionSido");
    var dsOrgSiGunGu = app.lookup("dsOrgRegionSgg");
    var grdList      = app.lookup("grdCnterSprt");
    var grdRowIdx    = grdList.getSelectedRowIndex();
    var grdCellIdx   = grdList.getSelectedCellIndices();
    
    var grdCtCd  = grdList.getRow(grdRowIdx).getRowData().CTPV_CD;
    var grdSsgCd = grdList.getRow(grdRowIdx).getRowData().CNTER_SGG_CD;
    
    var tmp1  = "";
    var tmp2  = "";
    
    for (var i = 0; i <= dsOrgSido.getRowCount(); i++){
            var engCtpv = dsOrgSido.getValue(i, "ENG_CTPV_NM");
            var ctSsg     = dsOrgSido.getValue(i, "SGG_CD");
        
            if(grdCtCd == ctSsg){
                tmp1 = engCtpv;
                    if(grdSsgCd != '' && grdSsgCd != null){
                        tmp2 = grdSsgCd;
                    }
                }
        }
    
     initValue = {
            "ENG_CTPV_NM" : tmp1,
            "RGN_CD" : tmp2,
            "LINK_UNT_TASKWK_SE_CD" : untTaskwk
     };
     
     
    var dsCnterSprtInst = app.lookup("dsCnterSprtInst"); 
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationCenterList", "센터검색", 1200, 600, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        var dsCnterSprtInst   = app.lookup("dsCnterSprtInst");
        var nIdx     = util.Grid.getIndex(app, "grdCnterSprt");
        var rowState = util.DataSet.getRowStateString(app, "dsCnterSprtInst", nIdx);        
        
        if(!ValueUtil.isNull(voReturnVal)){
            
            for(var i=0; i<voReturnVal.length; i++) {
                for(var j=0; j<dsCnterSprtInst.getRowCount(); j++) {
                    var sInstNo    = dsCnterSprtInst.getValue(j, "CNSTN_CNTER_INST_NO");
                    var sInstNm    = dsCnterSprtInst.getValue(j, "CNSTN_CNTER_INST_NM");

                    if(sInstNo    == voReturnVal[i]["INST_NO"] &&
                       sInstNm    == voReturnVal[i]["INST_NM"]) {
                        util.Msg.alert(app, (sInstNm) +  " 해당 동일기관이 존재합니다.\n다시 선택해주십시요.");
                        return;
                    }
                }

                var cnt = -1;
                if(i == 0) {
                    cnt = nIdx;
                } else {
                    app.lookup("dsCnterSprtInst").addRow();
                    var cnt = util.Grid.getRowCount(app, "grdCnterSprt")-1;
                }
                
                    grdList.getRow(cnt).setValue("CTPV_CD"            , voReturnVal[i]["CTPV_CD"]);
                    grdList.getRow(cnt).setValue("CNSTN_CNTER_INST_NO", voReturnVal[i]["INST_NO"]);
                    grdList.getRow(cnt).setValue("CNSTN_CNTER_INST_NM", voReturnVal[i]["INST_NM"]);
                    grdList.getRow(cnt).setValue("CNTER_SGG_CD"       , voReturnVal[i]["RGN_CD"]);
            } 
        }
                
        util.Control.redraw(app, "grdCnterSprt");     
        util.Grid.selectRow(app, "grdCnterSprt", 0, false);                      
        
    }, initValue);    
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb2Clear(e){
    var sipb2 = e.control;
    
    var grdList   = app.lookup("grdCnterSprt");
    var selRowIdx = grdList.getSelectedRowIndex();
    var grdRowCnt = grdList.getRowCount(); 
    
       
    grdList.getRow(selRowIdx).setValue("CNSTN_CNTER_INST_NO", null);
    grdList.getRow(selRowIdx).setValue("CNSTN_CNTER_INST_NM", null);
//    grdList.getRow(selRowIdx).setValue("CTPV_CD", null);
//    grdList.getRow(selRowIdx).setValue("CNTER_SGG_CD", null);
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdCnterSprtCellClick(e){
    var grdCnterSprt = e.control;
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput2Search(e){
    var selIdx   = util.Grid.getIndex(app, "grdExcnSrvcBizClList");

    var voInitValue = {"UNT_TASKWK_SE_CD" : untTaskwk};
    var dsExcnSrvcBizClList   = app.lookup("dsExcnSrvcBizClList");

    //프로그램조회
    util.Dialog.open(app, "app/itgcm/bizcmmns/popup/detaiaBizListPop", "세부사업목록조회", 1300, 648, function(e){
        
        //콜백함수
        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            for(var i = 0; i < dsExcnSrvcBizClList.getRowCount(); i++){
                var excnSrvcDetaiaBizNo = dsExcnSrvcBizClList.getValue(i, "EXCN_SRVC_DETAIA_BIZ_NO");
                if(excnSrvcDetaiaBizNo == voReturnVal["EXCN_SRVC_DETAIA_BIZ_NO"]){
                    util.Msg.alert(app, "해당 세부사업이 존재합니다.\n다시 선택해주십시요.");
                    return;
                }
            }            
            
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BIZ_YR"                  , voReturnVal["BIZ_YR"]);                   // 사업연도
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BIZ_CL_SE_CD"            , voReturnVal["BIZ_CL_SE_CD"]);             // 사업분류구분코드
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "EXCN_SRVC_BIZ_CL_NO"     , voReturnVal["EXCN_SRVC_BIZ_CL_NO"]);      // 실행서비스사업분류번호
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "SRVC_BIZ_NM"             , voReturnVal["SRVC_BIZ_NM"]);              // 실행서비스사업분류명
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "EXCN_SRVC_DETAIA_BIZ_NO" , voReturnVal["EXCN_SRVC_DETAIA_BIZ_NO"]);  // 실행서비스세부사업번호
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "EXCN_SRVC_DETAIA_BIZ_NM" , voReturnVal["EXCN_SRVC_DETAIA_BIZ_NM"]);  // 실행서비스세부사업명
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BIZ_BGNG_YMD"            , voReturnVal["BIZ_BGNG_YMD"]);             // 사업연도
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BIZ_END_YMD"             , voReturnVal["BIZ_END_YMD"]);              // 사업분류구분코드
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BGT_EXCN_AMT"            , voReturnVal["BGT_EXCN_AMT"]);             // 실행서비스사업분류번호
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "EXCN_SRVC_DETAIA_BIZ_CL_SE_CD", voReturnVal["EXCN_SRVC_DETAIA_BIZ_CL_SE_CD"]);     // 실행서비스세부사업분류구분코드

            util.Control.redraw(app, "grdExcnSrvcBizClList");
        }        
    }, voInitValue);
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e){
    if (e.property == "type") {
        if (e.newValue == "READ") {
            fn_setDtlCrud("READ");
        } else if (e.newValue == "CREATE") {
            fn_setDtlCrud("CREATE");
        }
    } else if (e.property == "data") {
        app.lookup("dmParam").build(e.newValue);
        app.lookup("dmParam").setValue("UNT_TASKWK_SE_CD", untTaskwk);
        ssgCnterSprtNo = app.lookup("dmParam").getValue("SGG_CNTER_SPRT_NO"); //서비스제공번호

        onBodyLoad();
        
    } else if(e.property == "rtnVal") {
        if(e.newValue) {
            rtnVal = e.newValue;
        }
    }
}
