/************************************************
 * @파일명 : caseReasseInsert.js
 * @프로그램명 :  
 * @작성자 : Lee.Jun.Yeong
 * @작성일자: 2022. 4. 29. 오전 11:21:41
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//=================================================================================
var util = createCommonUtil();

var maTabGrpId     = ["grpAftfctMng", "grpAftfctTrmn"];

var vsFormat       = app.getAppProperty("format");
var vdTodayDate    = moment().format(vsFormat);
var vsToday        = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10); //오늘일자(YYYYMMDD)

var untTaskwk      = util.Auth.getUserInfo(app, "UNT_TASKWK")      .replace(",", "").replace(",", "");
var untTaskwkSeCd  = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", "");

var sCaseMngNo     = null;
var sCaseMngOdrno  = null;
var sCasePrgrsStts = null;
var sTrprInfoNo    = null;
var sCaseTrmnYmd   = null;

var sMsCrudType    = "READ";

var vsAppId        = null;
var vcEmbDefInfo   = null;

var sUserNm = util.Auth.getUserInfo(app, "USER_NM");   //종사자명
var sUserNo = util.Auth.getUserInfo(app, "ENFSN_NO");  //종사자번호
var sInstNo = util.Auth.getUserInfo(app, "INST_NO");   //기관번호
var sInstNm = (util.Auth.getUserInfo(app, "AGENCY_CONTACTS").split("/"))[1];

var bOnload = true;
//=================================================================================
// [Function]
//=================================================================================     

function setUrl(poData){
    
    vsAppId = poData;

    vcEmbDefInfo = app.lookup("embapp5");
    vcEmbDefInfo.visible = true;

    cpr.core.App.load(poData, function(loadedApp){
        if(loadedApp){
            vcEmbDefInfo.app = loadedApp;
        }
    });
}
exports.setUrl = setUrl;

function callList(poData1, poData2, poData3){

    sCaseMngNo     = poData1;
    sCaseMngOdrno  = poData2;
    sCasePrgrsStts = poData3;

    util.DataMap.clear(app, "dmSearch");

    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_NO"   , poData1);
    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_ODRNO", poData2);

    util.Submit.send(app, "subOnLoadCaseReasse", function(pbSuccess) {
        if(pbSuccess) {
            doList();
        }
    });
}
exports.callList = callList;

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {

    util.DataSet.clear(app, "dsAftfctMngList");
    util.DataSet.clear(app, "dsAftfctTrmnList");

    //사후관리등록 목록조회
    util.Submit.send(app, "subAftfctMngList" , function(pbSuccess) {
        if(pbSuccess) {
            var dsAftfctMngList = app.lookup("dsAftfctMngList");
            var aftfcSrvcSeCd = dsAftfctMngList.getValue(0, "AFTFCT_SRVC_SE_CD");
            var ipb3 = app.lookup("ipb3");
            if(aftfcSrvcSeCd == "04"){
                var mlsfcSeCd = dsAftfctMngList.getValue(0, "SRVC_RESRCE_MLSFC_SE_CD");
                var dsSrvcResrceMlsfcSeCd = app.lookup("dsSrvcResrceMlsfcSeCd");
                var rNum = dsSrvcResrceMlsfcSeCd.findFirstRow("CMMNS_CD_VALUE == '" + mlsfcSeCd + "'").getIndex();
                var rText = dsSrvcResrceMlsfcSeCd.getValue(rNum, "CMMNS_CD_VALUE_NM");
                if(rText.indexOf("기타(텍스트 입력)") > -1){
                    ipb3.readOnly = false;
                } else {
                    ipb3.readOnly = true;
                    ipb3.value = "";
                }
            } else {
                ipb3.readOnly = true;
            }
            srvcClVisible();
            setDsAftfctMngRowCnt();           
        }
    });

    //사후관리종결 목록조회
    util.Submit.send(app, "subAftfctTrmnList", function(pbSuccess) {
        if(pbSuccess) {                    
        }
    });

    //재조회시 서브화면 재조회 이벤트
    callDetailList();

    if (psStatus == "save") {
        //갱신된 데이터가 조회되었습니다.
        util.Msg.notify(app, "INF-M005");
    } else {
        //조회되었습니다.
        util.Msg.notify(app, "INF-M001");
    }

    util.Control.redraw(app, "fldCaseReasse");

    if(util.DataSet.getRowCount(app, "dsAftfctMngList") > 0) {
        util.Grid.selectRow(app, "grdAftfctMngList", 0);

        app.lookup("cmnMultifileupload").getFiles();
    }

    var stts = "";

    //대상자기본정보 사례진행상태구분코드 셋팅
    app.getHostAppInstance().getAllDataControls().forEach(function(ctrl) {
        if(ctrl.type == "dataset") {
            if(ctrl.id == "dsDetailInfo") {
                stts         = ctrl.getValue(0, "CASE_PRGRS_STTS_SE_CD");
                sTrprInfoNo  = ctrl.getValue(0, "TRPR_INFO_NO");
                sCaseTrmnYmd = ctrl.getValue(0, "CASE_TRMN_YMD");

                if(app.lookup("dsAftfctTrmnList").getRowCount() > 0) {
                    ctrl.setValue(0, "CASE_PRGRS_STTS_SE_CD", app.lookup("dsAftfctTrmnList").getValue(0, "CASE_PRGRS_STTS_SE_CD"));                    
                    ctrl.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);

                    stts = app.lookup("dsAftfctTrmnList").getValue(0, "CASE_PRGRS_STTS_SE_CD");
                    
                }
            }
        }
    });

    //사례진행상태구분코드(08:사례(사후)관리종결, 10:재개입, 11:사례재등록)
    if(stts == "08" || stts == "10" || stts == "11") {
        util.Tab.setSelectedTabItemById(app, "fldCaseReasse", "2");

        util.Control.setReadOnly(app, true , maTabGrpId);
    }
}

function callDetailList() {

    if(!ValueUtil.isNull(sCaseMngNo) && !ValueUtil.isNull(sCaseMngOdrno)) {
        if(vcEmbDefInfo == null) {
            vcEmbDefInfo = app.lookup("embapp5");
        }

        if(vcEmbDefInfo.hasAppMethod("callList")){
            vcEmbDefInfo.callAppMethod("callList", sCaseMngNo, sCaseMngOdrno);
        }
    }
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(poData1, poData2, poData3) {

    var vnSeltTabId = util.Tab.getSelectedId(app, "fldCaseReasse");

    var submission = "";    

    //사후관리등록
    if(vnSeltTabId == "1") {
        if (!util.validate(app, "grdAftfctMngList")) {
            return false;
        }
        
        var objDs = app.lookup("dsAftfctMngList");
        console.log("objDs = ", objDs.getRowDataRanged());
        if(objDs.getRowCount() == 0) {
            util.Msg.alert(app, "사후관리 목록을 등록해 주십시요.");
            return false;
        } else {
            if(objDs.getRowCount() == objDs.getRowStatedCount(cpr.data.tabledata.RowState.DELETED)) {
                //util.Msg.alert(app, "사후관리 목록을 등록해 주십시요.");
                //return false;
            } else {
                for(var i=0; i<objDs.getRowCount(); i++) {
                    var sMsg = "사후관리목록의 " + (i+1) + "번째 사후관리상세 데이터에서";

                    var sAftfctActnMatterCn = objDs.getValue(i, "AFTFCT_ACTN_MATTER_CN"); //사후조치사항내용                    
                    if(ValueUtil.isNull(sAftfctActnMatterCn)) {
                        util.Msg.alert(app, sMsg + " 사후관리내용 및 조치사항은(는) 필수 입력 항목입니다.");
                        return false;
                    }

                    if(objDs.getRowState(i) == cpr.data.tabledata.RowState.INSERTED ||
                       objDs.getRowState(i) == cpr.data.tabledata.RowState.UPDATED) {
                        var sAftfctMngYmd = objDs.getValue(i, "AFTFCT_MNG_YMD");
                        if(!ValueUtil.isNull(sAftfctMngYmd)) {
                            if(cpr.utils.Util.toNumber(sAftfctMngYmd) < cpr.utils.Util.toNumber(sCaseTrmnYmd)) {                                
                                util.Msg.alert(app, sMsg + " 사후관리일자는 사례종결일자보다 이전일 수 없습니다.");
                                return false;
                            }
                        }
                    }
                    
                    // 2023.04.10 사후관리 서비스분류 추가에 따른 validation 추가
                    var aftfctSrvcSeCd = objDs.getValue(i, "AFTFCT_SRVC_SE_CD");
                    if(aftfctSrvcSeCd == "4"){ // 사후지원
                        var srvcResrceMlsfcSeCd = objDs.getValue(i, "SRVC_RESRCE_MLSFC_SE_CD");
                        if(ValueUtil.isNull(srvcResrceMlsfcSeCd)) {
                            util.Msg.alert(app, sMsg + "\n서비스분류를 선택해주세요.");
                            return false;
                        }
                        var dsSrvcResrceMlsfcSeCd = app.lookup("dsSrvcResrceMlsfcSeCd");
                        dsSrvcResrceMlsfcSeCd.clearFilter();
                        var rNum = dsSrvcResrceMlsfcSeCd.findFirstRow("CMMNS_CD_VALUE == '" + srvcResrceMlsfcSeCd + "'").getIndex();
                        var rText = dsSrvcResrceMlsfcSeCd.getValue(rNum, "CMMNS_CD_VALUE_NM");
                        if(rText.indexOf("기타(텍스트 입력)") > -1){
                            var srvcResrceEtcCn = objDs.getValue(i, "SRVC_RESRCE_ETC_CN");
                            if(ValueUtil.isNull(srvcResrceEtcCn)) {
                                util.Msg.alert(app, sMsg + "\n'기타(텍스트 입력)'선택 시 기타내용을 입력해 주세요.");
                                return false;
                            }
                        }
                    }
                }
            }
        }

        var comList = AppUtil.getComponentList(app, "grpAftfctMng", "grid");
        for(var i=0; i<comList.length; i++) {
            var comObj = comList[i];

            var sId      = comObj.id;
            var objDs    = comObj.dataSet;
            var nRowCnt  = objDs.getRowCount();                
            var arrColNm = objDs.getColumnNames();

            for(var j=0; j<nRowCnt; j++) {
                for(var k=0; k<arrColNm.length; k++) {
                    var nCellIdx = comObj.getCellIndex(arrColNm[k]);
                    if(nCellIdx > -1) {
                        var dtlCol = comObj.detail.getColumn(nCellIdx);
                        if(dtlCol != null) {
                            var objCtrl = dtlCol.control;
                            if(objCtrl != null) {
                                var bVisible  = objCtrl.visible;
                                var bEnabled  = objCtrl.enabled;
                                var bReadOnly = objCtrl.readOnly;

//                                if(objCtrl.type == "combobox" && bVisible && bEnabled && !bReadOnly) {
                                if(objCtrl.type == "combobox") {
                                    var sHeadText = util.Grid.getHeaderColumnText(app, sId, arrColNm[k]);
                                    var sColText  = comObj.getCellText(j, nCellIdx);
                                    if(!ValueUtil.isNull(sColText)) {
                                        if(sColText.indexOf("[삭제]") > -1 || sColText.indexOf("[미지원]") > -1) {
                                            util.Msg.alert(app, "삭제 또는 미지원 코드가 선택되어 있습니다.\n" + sHeadText + " 항목을(를) 확인해 주세요.");
                                            return false;
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        submission = "subAftfctMngSave";

        //업무영역 출력화면 유효성체크
        if(vcEmbDefInfo.hasAppMethod("chkVal")){
            if(!vcEmbDefInfo.callAppMethod("chkVal", "Y")) return false;
        }
    }
    //사후관리종결
    else if(vnSeltTabId == "2") {
        if (!util.validate(app, "grp76")) {
            return false;
        }

        var sAftfctTrmnYmd = app.lookup("dsAftfctTrmnList").getValue(0, "AFTFCT_TRMN_YMD");
        if(!ValueUtil.isNull(sAftfctTrmnYmd)) {
            if(cpr.utils.Util.toNumber(sAftfctTrmnYmd) < cpr.utils.Util.toNumber(sCaseTrmnYmd)) {
                util.Msg.alert(app, "사후종결일자는 사례종결일자보다 이전일 수 없습니다.");
                return false;
            }
        }
        
        // 미지원/삭제 코드 선택 확인
        var bFlag = true;
        var sMsg  = "";

        var comList = AppUtil.getComponentList(app, "grpAftfctTrmn", "radiobutton");
        for(var i=0; i<comList.length; i++) {
            var comObj = comList[i];

            var sText       = comObj.text;
            var sFiledLabel = comObj.fieldLabel;

            if(comObj.visible && comObj.enabled && !comObj.readonly) {
                if(sText.indexOf('[삭제]') > -1 || sText.indexOf('[미지원]') > -1) {
                    bFlag = false;

                    if(ValueUtil.isNull(sMsg)) {
                        sMsg = "삭제 또는 미지원 코드가 선택되어 있습니다.\n" + sFiledLabel + "을(를) 확인해 주세요.";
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

        submission = "subAftfctTrmnSave";
    }

    //단위업무_ACTION_URL 조회
    util.DataMap.setValue(app, "dmUrlParam", "CMMNS_CD"    , "UNT_TASKWK_ACTION_URL");
    util.DataMap.setValue(app, "dmUrlParam", "TASKWK_SE_CD", poData1);
    util.DataMap.setValue(app, "dmUrlParam", "STEP"        , "06");

    util.Submit.send(app, "subUrl", function(pbSuccess){
        if (pbSuccess) {
	        if(vnSeltTabId == 1) {
	            var aftfctMngCmmnsActionUrl = "/isry/itgcm/casemng/caseunity/processCaseAftfctMngDetail.do";

	            var sPageUrl = null;
                for(var i=0; i< util.DataSet.getRowCount(app, "dsUrlList"); i++){
                    sPageUrl = util.DataSet.getValue(app, "dsUrlList", i, "PAGE_URL");
                }

                if (!(ValueUtil.isNull(sPageUrl) || sPageUrl == 0)){
                    app.lookup(submission).action = sPageUrl;
                }

                if(vsAppId != null) {
                    //업무영역 출력화면에서 데이터셋 추출하여 서브미션에 Add
                    vcEmbDefInfo.getEmbeddedAppInstance().getAllDataControls().forEach(function(ctrl) {
                        if(ctrl.type == "dataset") {
                            app.lookup(submission).addRequestData(ctrl, "all");
                        }
                    });
                }

                if((app.lookup(submission).action).indexOf(aftfctMngCmmnsActionUrl) < 0 ) {
                    util.Submit.send(app, submission, function(pbSuccess){
                        if (pbSuccess) {
                            app.lookup(submission).action = aftfctMngCmmnsActionUrl;

                        } else {
                            util.Msg.alert(app, "단위업무 영역 저장 실패.");
                            return false;
                        }
                    });
                }

	            //첨부파일 저장 실행
                var objMultifileupload = app.lookup("cmnMultifileupload");//첨부파일
                objMultifileupload.send(function(){
                    var sAtfino = "";
                    if(objMultifileupload.getFileList().length > 0) {
                        sAtfino = app.lookup("dsAftfctMngList").getValue(0, "ATFINO");
                    }

                    for(var i=0; i<app.lookup("dsAftfctMngList").getRowCount(); i++) {
                        app.lookup("dsAftfctMngList").setValue(i, "ATFINO", sAtfino);                    
                    }

                    util.Submit.send(app, submission, function(pbSuccess){
                        if (pbSuccess) {

                            util.Msg.alert(app, "저장 되었습니다.");
                            doList("save");

                            if(app.getHostAppInstance().hasAppMethod("setStepNocs")) {
                                app.getHostAppInstance().callAppMethod("setStepNocs");                            
                            }
                            if(app.getHostAppInstance().hasAppMethod("setDtlCrud")) {
                                app.getHostAppInstance().callAppMethod("setDtlCrud", "READ");                            
                            }
                        } else {
                            util.Msg.alert(app, "업무공통 영역 저장 실패.");
                            return false;
                        }
                    });
                });

	        } else {

	            //사후종결구분
                var sAftfctTrmnSeCd = app.lookup("dsAftfctTrmnList").getValue(0, "AFTFCT_TRMN_SE_CD");
                if(sAftfctTrmnSeCd == "05") {
                    util.Msg.confirm(app, "사후종결 선택시 더이상 재개입이 불가능합니다.", null,
                    function() {    //저장진행
                        util.Submit.send(app, submission, function(pbSuccess){
                            if (pbSuccess) {
                                util.Msg.alert(app, "저장 되었습니다.");
                                doList("save");

                                if(app.getHostAppInstance().hasAppMethod("setStepNocs")) {
                                    app.getHostAppInstance().callAppMethod("setStepNocs");                            
                                }
                                if(app.getHostAppInstance().hasAppMethod("setDtlCrud")) {
                                    app.getHostAppInstance().callAppMethod("setDtlCrud", "READ_ONLY");                            
                                }
                            } else {
                                util.Msg.alert(app, "저장 실패.");
                                return false;
                            }
                        });
                    },
                    function() {    //저장취소
                        return false;
                    }, "저장확인");

                } else {
                    util.Submit.send(app, submission, function(pbSuccess){
                        if (pbSuccess) {
                            util.Msg.alert(app, "저장 되었습니다.");
                            doList("save");

                            if(app.getHostAppInstance().hasAppMethod("setStepNocs")) {
                                app.getHostAppInstance().callAppMethod("setStepNocs");                            
                            }
                            if(app.getHostAppInstance().hasAppMethod("setDtlCrud")) {
                                app.getHostAppInstance().callAppMethod("setDtlCrud", "READ_ONLY");                            
                            }
                        } else {
                            util.Msg.alert(app, "저장 실패.");
                            return false;
                        }
                    });
                }
	        }
        }
    });

    return true;
}
exports.doSave = doSave;

//불러오기 활성화 이벤트
function setDtlStts(msCrudType){

    sMsCrudType = msCrudType;

    if(vcEmbDefInfo == null) {
        vcEmbDefInfo = app.lookup("embapp5");
    }

    if(vcEmbDefInfo.hasAppMethod("setDtlStts")) { vcEmbDefInfo.callAppMethod("setDtlStts", msCrudType);}

}
exports.setDtlStts = setDtlStts;

//화면 하단 '취소'버튼 클릭시 DS를 REVERT처리
function setRevert(){

    app.lookup("dsAftfctMngList") .revert(); //사후관리
    app.lookup("dsAftfctTrmnList").revert(); //사후종료

    setDsAftfctMngRowCnt();

    if(vcEmbDefInfo == null) {
        vcEmbDefInfo = app.lookup("embapp5");
    }

    if(vcEmbDefInfo.getEmbeddedAppInstance() != null) {
        vcEmbDefInfo.getEmbeddedAppInstance().getAllDataControls().forEach(function(ctrl) {
            if(ctrl.type == "dataset") {
                ctrl.revert();
            }
        });
    }
}
exports.setRevert = setRevert;

function tabControl() {

    util.Tab.setSelectedTabItemById(app, "fldCaseReasse", "1", false);

    util.Control.redraw(app, "fldCaseReasse"); 
}

function setDsAftfctMngRowCnt() {

    app.lookup("comGridTitle15").setAppProperty("rowCount", 0);
    app.lookup("comGridTitle15").setAppProperty("rowCount", app.lookup("dsAftfctMngList").getRowCount());
    if(bOnload){
        bOnload = false;
        onGrdAftfctMngListSelectionChange();
    }
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){

    if(ValueUtil.isNull(untTaskwk)) {
        untTaskwk = untTaskwkSeCd;
    }

    tabControl();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onIpbTrmnAplyPicNoSearch(e){

    var ipbTrmnAplyPicNo = e.control;

    if(sMsCrudType != "READ") {

        //종사자(사후담당자)검색
        util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자검색", 1200, 670, function(e) {
    
            var dialog = e.control;
            var picIdx = app.lookup("grdAftfctMngList").getSelectedRowIndex();
            var voReturnVal = dialog.returnValue;
    
            if(!ValueUtil.isNull(voReturnVal)){
                var dsAftfctMngList = app.lookup("dsAftfctMngList");
    
                //리턴값 설정
                dsAftfctMngList.setValue(picIdx, "PIC_NM_ENCPT", voReturnVal.getValue("FLNM"));      //종사자명(FLNM_ENCPT)
                dsAftfctMngList.setValue(picIdx, "PIC_NO"      , voReturnVal.getValue("MEMBER_NO")); //종사자번호(MEMBER_NO)
                dsAftfctMngList.setValue(picIdx, "PIC_INST_NM" , voReturnVal.getValue("INST_NM"));   //기관명(INST_NM)
                dsAftfctMngList.setValue(picIdx, "PIC_INST_NO" , voReturnVal.getValue("INST_NO"));   //기관번호(INST_NO)
    
                util.Control.redraw(app, "grpAftfctMng");
            }
        });        
    }
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 사후관리등록_사후관리방법
 */
function onRdb8SelectionChange(e){

    var sttsVal = app.lookup("rdb8").value;
    
    util.Control.setValue(app, "ipb9", "");

    //기타인 경우
    if(sttsVal == "99") {
        util.Control.setReadOnly(app, false, "ipb9");
    } else {
        util.Control.setReadOnly(app, true , "ipb9");
    }    
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 사후관리등록_사후서비스구분
 */
function onRdb7SelectionChange(e){

    //var sttsVal = app.lookup("rdb7").value;

    //util.Control.setValue(app, "ipb10", "");

    //기타인 경우
    /*
    ** 2023.04.10 모니터링과 사후지원 코드만 남기가 삭제. 2023.02.22 박정식 팀장님 한글파일 참조 
    if(sttsVal == "99") {
        util.Control.setReadOnly(app, false, "ipb10");
    } else {
        util.Control.setReadOnly(app, true , "ipb10");        
    }
    */
    srvcClVisible();
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 사후관리등록 tab
 */
function onComBtnGrid1Insert(e){

    var selIdx = app.lookup("grdAftfctMngList").getSelectedRowIndex();
    
    //사후관리
    app.lookup("dsAftfctMngList").setValue(selIdx, "CASE_MNG_NO"    , sCaseMngNo);
    app.lookup("dsAftfctMngList").setValue(selIdx, "CASE_MNG_ODRNO" , sCaseMngOdrno);
    app.lookup("dsAftfctMngList").setValue(selIdx, "TRPR_INFO_NO"   , sTrprInfoNo);
    app.lookup("dsAftfctMngList").setValue(selIdx, "AFTFCT_MNG_YMD" , vsToday);

    //사후관리대상자
    app.lookup("dsAftfctMngList").setValue(selIdx, "PIC_NO"         , sUserNo);
    app.lookup("dsAftfctMngList").setValue(selIdx, "PIC_NM_ENCPT"   , sUserNm);
    app.lookup("dsAftfctMngList").setValue(selIdx, "PIC_INST_NO"    , sInstNo);
    app.lookup("dsAftfctMngList").setValue(selIdx, "PIC_INST_NM"    , sInstNm);
    app.lookup("dsAftfctMngList").setValue(selIdx, "PCHPRS_YN"      , "Y");
    app.lookup("dsAftfctMngList").setValue(selIdx, "PCHPRS_DSGN_YMD", vsToday);
    app.lookup("dsAftfctMngList").setValue(selIdx, "PIC_DSGN_YMD"   , vsToday);

    setDsAftfctMngRowCnt();
    srvcClVisible();
}

/*
 * 탭 폴더에서 selection-change 이벤트 발생 시 호출.
 * Tab Item을 선택한 후에 발생하는 이벤트.
 */
function onFldCaseReasseSelectionChange(e){

    util.DataMap.clear(app, "dmSearch");
    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_NO"   , sCaseMngNo);
    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_ODRNO", sCaseMngOdrno);

    var submission = null;
    var callFunc   = "";

    var vnSeltTabId = util.Tab.getSelectedId(app, "fldCaseReasse");

    //사후관리등록
    if(vnSeltTabId == "1") {
        util.DataSet.clear(app, "dsAftfctMngList");

        submission = "subAftfctMngList";
        callFunc   = "setDsAftfctMngRowCnt()";
    }
    //사후관리종결
    else if(vnSeltTabId == "2") {
        util.DataSet.clear(app, "dsAftfctTrmnList");

        submission = "subAftfctTrmnList";
    }

    //조회 서브미션 호출
    util.Submit.send(app, submission, function(pbSuccess) {
        if (pbSuccess) {
            //조회되었습니다.
            util.Msg.notify(app, "INF-M001");

            eval(callFunc);

            if(vnSeltTabId == "1") {
                if(util.DataSet.getRowCount(app, "dsAftfctMngList") > 0) {
                    util.Grid.selectRow(app, "grdAftfctMngList", 0); 

                    app.lookup("cmnMultifileupload").getFiles();   
                }
            } else {
                var objDs = app.lookup("dsAftfctTrmnList");
                if(objDs.getRowCount() == 0) {
                    objDs.addRow();
                    objDs.setValue(0, "CASE_MNG_NO"         , sCaseMngNo);
                    objDs.setValue(0, "CASE_MNG_ODRNO"      , sCaseMngOdrno);
                    objDs.setValue(0, "TRPR_INFO_NO"        , sTrprInfoNo);
                    objDs.setValue(0, "AFTFCT_TRMN_APLY_YMD", vsToday);
                    objDs.setValue(0, "AFTFCT_TRMN_SRNG_YMD", vsToday);
                }
            }
        }

        util.Control.redraw(app, "fldCaseReasse");
    });
}

/*
 * 데이트 인풋에서 before-value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 value-change가 발생합니다.
 * 사후관리일자
 */
function onDti3BeforeValueChange(e){

    var dti3 = e.control;

    var sDate = e.newValue;
    if(!ValueUtil.isNull(sDate)) {        
        if(cpr.utils.Util.toNumber(sDate) < cpr.utils.Util.toNumber(sCaseTrmnYmd)) {
            util.Msg.alert(app, "사후관리일자는 사례종결일자보다 이전일 수 없습니다.");
            return false;
        }
    }
}

/*
 * 데이트 인풋에서 before-value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 value-change가 발생합니다.
 * 사후종결일자
 */
function onDti12BeforeValueChange(e){

    var dti12 = e.control;

    var sDate = e.newValue;
    if(!ValueUtil.isNull(sDate)) {
        if(cpr.utils.Util.toNumber(sDate) < cpr.utils.Util.toNumber(sCaseTrmnYmd)) {
            util.Msg.alert(app, "사후종결일자는 사례종결일자보다 이전일 수 없습니다.");
            return false;
        }
    }
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 사후관리종결_사후종결구분
 */
function onRdb9SelectionChange(e){
    
    var rdb9 = e.control;
    
    var sVal = app.lookup("rdb9").value;
    if(sVal == "05") {
        util.Msg.alert(app, "사후종결 선택시 더이상 재개입이 불가능합니다.");
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv1SelectionChange(e){
    srvcResrceFilterSet("combo");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv2SelectionChange(e){
    var srvcResrceMlsfcSeCd = app.lookup("cmbSvcLv2").text;
    var ipb3 = app.lookup("ipb3");
    if(srvcResrceMlsfcSeCd.indexOf("기타(텍스트 입력)") > -1){
        ipb3.readOnly = false;
    } else {
        ipb3.readOnly = true;
        ipb3.value = "";
    }
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrdAftfctMngListSelectionChange(e){
    srvcResrceFilterSet("grid");
}

function srvcResrceFilterSet(changeType){
    var grdAftfctMngList = app.lookup("grdAftfctMngList");
    var dsAftfctMngList = app.lookup("dsAftfctMngList");
    var rNum = grdAftfctMngList.getSelectedRowIndex();
    var dsSrvcResrceMlsfcSeCd = app.lookup("dsSrvcResrceMlsfcSeCd");
    var srvcResrceLclasSeCd = dsAftfctMngList.getValue(rNum, "SRVC_RESRCE_LCLAS_SE_CD");
    if(!ValueUtil.isNull(srvcResrceLclasSeCd)) {
        dsSrvcResrceMlsfcSeCd.setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 2) =='" + srvcResrceLclasSeCd + "'");
    } else {
        dsSrvcResrceMlsfcSeCd.setFilter("value == ''");
    }
    if(changeType == "combo"){
        dsAftfctMngList.setValue(rNum, "SRVC_RESRCE_MLSFC_SE_CD", "");
    }
    if(changeType == "grid"){
        var ipb3 = app.lookup("ipb3");
        if(app.lookup("cmbSvcLv2").text.indexOf("기타(텍스트 입력)") > -1){
            ipb3.readOnly = false;
        } else {
            ipb3.readOnly = true;
            ipb3.value = "";
        }
    }
    srvcClVisible();
}

function srvcClVisible(){
    var grdAftfctMngList = app.lookup("grdAftfctMngList");
    var dsAftfctMngList = app.lookup("dsAftfctMngList");
    var rNum = grdAftfctMngList.getSelectedRowIndex();
    if(rNum < 0){
        rNum = 0;
    }
    var sttsVal = dsAftfctMngList.getValue(rNum, "AFTFCT_SRVC_SE_CD");
    if(sttsVal == "4"){ // 사후지원
        util.Control.setVisible(app, true, [ "opt3", "cmbSvcLv1", "cmbSvcLv2", "ipb3" ]);
    } else {
        util.Control.setVisible(app, false, [ "opt3", "cmbSvcLv1", "cmbSvcLv2", "ipb3" ]);
    }
    util.Control.redraw(app, "grp33"); 
}