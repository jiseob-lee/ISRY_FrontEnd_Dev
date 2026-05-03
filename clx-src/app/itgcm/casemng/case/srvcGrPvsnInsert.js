/************************************************
 * @파일명 : itgcm10041.js
 * @프로그램명 :  
 * @작성자 : Song.Young.Il
 * @작성일자: 2022. 2. 7. 오후 5:46:19
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.8.11. Cha.Yoon.Hee 디자인 수정]
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var msCrudType  = "READ"; // step에 따른 탭 상태

//사용자 권한 시스템
var userInfo  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");
var untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");

//날짜설정
var vsFormat    = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat);                          // 오늘일자
var vsToday     = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10);  // 오늘일자(YYYYMMDD)

var sUserNm = util.Auth.getUserInfo(app, "USER_NM");   //종사자명
var sUserNo = util.Auth.getUserInfo(app, "ENFSN_NO");  //종사자번호
var sInstNo = util.Auth.getUserInfo(app, "INST_NO");   //기관번호
var sInstNm = (util.Auth.getUserInfo(app, "AGENCY_CONTACTS").split("/"))[1];

var sPvsnNo   = "" //서비스제공번호
var sResrceNo = "" //자원번호

var sProgListInqSe = ""; //프로그램목록조회 구분

var rtnVal;

var sSrvcExcnBizChcPsbltyYn = "N"; //서비스실행사업선택가능여부

var instTypeSeCd = util.Auth.getUserInfo(app, "INST_TYPE_SE_CD");         // 기관구분유형
var groupAuthrtSeCd = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");         // 종사자역할구분
var instTypeDiv = groupAuthrtSeCd.substr(0,1);
var roleDiv = groupAuthrtSeCd.substr(1,1);

//=================================================================================
// [Function]
//=================================================================================
/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function setDtlCrud(psType) {
    
    if (psType == "READ") {
        
        util.Control.setReadOnly(app, true , ["grpData"]);
        util.Control.setReadOnly(app, true , ["grpCaseTrprList"]);
        util.Control.setVisible (app, false, ["btnSave", "btnRestore"]);
        
        // util.Control.setVisible (app, true , ["btnUpdate", "btnDelete"]);
        util.Control.setEnable  (app, false, ["btnCallPlanHstr", "btnCallExcnHstr"]);

        app.lookup("dsCaseTrprList").clearFilter();

        msCrudType = "READ";

    } else {
        
        if (psType == "CREATE") {
            app.lookup("dsDetailInfo")  .clear();
            app.lookup("dsCaseTrprList").clear();
            app.lookup("dsProgramList") .clear();

            app.lookup("dsDetailInfo").insertRow(0);
            app.lookup("dsDetailInfo").setValue(0, "PIC_NO"                     , sUserNo);
            app.lookup("dsDetailInfo").setValue(0, "PIC_NM"                     , sUserNm);
            app.lookup("dsDetailInfo").setValue(0, "TKCG_INST_NO"               , sInstNo);
            app.lookup("dsDetailInfo").setValue(0, "TKCG_INST_NM"               , sInstNm);
            app.lookup("dsDetailInfo").setValue(0, "SRVC_EXCN_BIZ_CHC_PSBLTY_YN", sSrvcExcnBizChcPsbltyYn);
            app.lookup("dsDetailInfo").setValue(0, "SRVC_GR_PVSN_YN"            , "Y");
            
            msCrudType = "CREATE";
            
        } else if (psType == "UPDATE") {            
            msCrudType = "UPDATE";
        }
                
        util.Control.setReadOnly(app, false, ["grpData"]);
        util.Control.setReadOnly(app, false, ["grpCaseTrprList"]);
        util.Control.setVisible (app, true , ["btnSave", "btnRestore"]);
        util.Control.setVisible (app, false, ["btnUpdate", "btnDelete"]);
        
        util.Control.setEnable  (app, true , ["btnCallPlanHstr", "btnCallExcnHstr"]);
    }
    
    util.Control.redraw(app, "grpData");
    util.Control.redraw(app, "grpCaseTrprList");
    
}

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
			if(psStatus == "save") {
				//갱신된 데이터가 조회되었습니다.
				util.Msg.notify(app, "INF-M005");
			} else {
				//조회되었습니다.
				util.Msg.notify(app, "INF-M001");
			}

			//첨부파일 정보 조회
            app.lookup("cmnMultifileupload").getFiles();

            sResrceNo = app.lookup("dsDetailInfo").getValue(0, "RESRCE_NO"); //자원번호
            app.lookup("dmParam").setValue("RESRCE_NO", sResrceNo);
            //사례대상자조회 서브미션 호출
            app.lookup("dsCaseTrprList").clear();
            util.Submit.send(app, "subCaseTrprList", function(pbSuccess){
                if(untTaskwk == 'U07' || untTaskwk == 'U08' || untTaskwk == 'U09' || untTaskwk == 'U10'){    
                    util.Control.setVisible(app, false, "grpExcnSrvcBizClList");
                    util.DataSet.clear(app, "dsExcnSrvcBizClList");
                }else{
                    util.Control.setVisible(app, true, "grpExcnSrvcBizClList");
                }
                
                setDsCaseTrprRowCnt();
            });

            sProgListInqSe = "2";
            onCmbPvsnServiceTypeSelectionChange();
            
            var dsDetailInfo = app.lookup("dsDetailInfo");
            var tkcgInstNo = dsDetailInfo.getValue(0, "TKCG_INST_NO");
            var picNo = dsDetailInfo.getValue(0, "PIC_NO");

            // 내가 등록한 기관이면서 담당자, 총괄, 기관 일때만 노출 20230619 송태수.
            if (sInstNo == tkcgInstNo && (picNo == sUserNo || roleDiv == "1" || roleDiv == "2")) {
                util.Control.setVisible (app, true , ["btnUpdate", "btnDelete"]);
            } else {
                util.Control.setVisible (app, false , ["btnUpdate", "btnDelete"]);
            }
            
			util.Control.redraw(app, "grp6");
			util.Control.redraw(app, "grpData");
		}
	});
}

function setSrvcExcnBizView() {

    //console.log("sSrvcExcnBizChcPsbltyYn : " + sSrvcExcnBizChcPsbltyYn);

    util.Control.setVisible(app, false, "opt3");
    util.Control.setVisible(app, false, "sipb1");
    
    if(sSrvcExcnBizChcPsbltyYn == "Y") {
        util.Control.setVisible(app, true, "opt3");
        util.Control.setVisible(app, true, "sipb1");
       
    }
}

function caseTrprList(sSrvcExcnBizNo) {

    var dmBizNoCaseTrpr = app.lookup("dmBizNoCaseTrpr");
    var dsDetailInfo = app.lookup("dsDetailInfo");
    dmBizNoCaseTrpr.clear();
    dmBizNoCaseTrpr.setValue("UNT_TASKWK_SE_CD", untTaskwk);      //단위업무구분코드
    dmBizNoCaseTrpr.setValue("SRVC_EXCN_BIZ_NO", sSrvcExcnBizNo); //서비스실행사업번호
    dmBizNoCaseTrpr.setValue("INST_NO", dsDetailInfo.getValue(0,'TKCG_INST_NO')); //주담당자기관번호

    //서비스실행사업번호 기준 사례대상자 조회 서브미션 호출
    util.Submit.send(app, "subBizNoCaseTrprList", function(pbSuccess) {
        if(pbSuccess) {
            app.lookup("dsCaseTrprList").clear();
            app.lookup("dsBizNoCaseTrprList").copyToDataSet(app.lookup("dsCaseTrprList"));

            var sOrgResrceNo = app.lookup("dsDetailInfo").getValue(0, "ORG_RESRCE_NO");
            var sResrceNo    = app.lookup("dsDetailInfo").getValue(0, "RESRCE_NO");

            for(var i=0; i<app.lookup("dsCaseTrprList").getRowCount(); i++) {
                if(!ValueUtil.isNull(sOrgResrceNo) && sResrceNo != sOrgResrceNo) {
                    app.lookup("dsCaseTrprList").setValue(i, "SRVC_PVSN_NO", "");
                } else {
                    app.lookup("dsCaseTrprList").setValue(i, "SRVC_PVSN_NO", app.lookup("dsDetailInfo").getValue(0, "SRVC_PVSN_NO"));
                }
                app.lookup("dsCaseTrprList").setValue(i, "RESRCE_NO"       , app.lookup("dsDetailInfo").getValue(0, "RESRCE_NO"));                            
            }

            setDsCaseTrprRowCnt();

            util.Control.redraw(app, "grpCaseTrprList");
        }
    });
}

function setDsCaseTrprRowCnt() {

    app.lookup("comGridTitle2").setAppProperty("rowCount", 0);
    app.lookup("comGridTitle2").setAppProperty("rowCount", app.lookup("dsCaseTrprList").getRowCount());
}

function setDsProgramRowCnt() {

    app.lookup("comGridTitle20").setAppProperty("rowCount", 0);
    app.lookup("comGridTitle20").setAppProperty("rowCount", app.lookup("dsProgramList").getRowCount());
}

//=================================================================================
// [Control Event Function]
//=================================================================================
/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	if(untTaskwk == "U03"){
	    app.lookup("comFormTitle4").InfoMessage = "※자원제공기간은 최장 1년 까지만 입력이 가능 합니다.";
	}
	
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnLoad", function(pbSuccess){
		if(pbSuccess){
		    
		    //서비스사업실행선택가능여부 셋팅
            var dsUntTaskwkSeCd = app.lookup("dsUntTaskwkSeCd");
            var iRowData        = dsUntTaskwkSeCd.findFirstRow("CMMNS_CD_VALUE == '" + untTaskwk + "'");

            var rIdx = -1;
            if(iRowData != null) {
                rIdx = iRowData.getIndex();
            }

            sSrvcExcnBizChcPsbltyYn = dsUntTaskwkSeCd.getValue(rIdx, "ADDTNG_MNG_VALUE3"); //서비스사업실행선택가능여부
            if(app.lookup("dsDetailInfo").getRowCount() > 0) {
                app.lookup("dsDetailInfo").setValue(0, "SRVC_EXCN_BIZ_CHC_PSBLTY_YN", sSrvcExcnBizChcPsbltyYn);
            }

            setSrvcExcnBizView();
            //doList();
		    util.Control.redraw(app, "grpData");
		}
	});

	app.lookup("comsearchinput2").focus();
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e){

    if (e.property == "type") {
        if (e.newValue == "READ") {
            setDtlCrud("READ");
        } else if (e.newValue == "CREATE") {
            setDtlCrud("CREATE");
        }
    } else if (e.property == "data") {
        app.lookup("dmParam").build(e.newValue);
        app.lookup("dmParam").setValue("UNT_TASKWK_SE_CD", untTaskwk);
        sPvsnNo = app.lookup("dmParam").getValue("SRVC_PVSN_NO"); //서비스제공번호

        doList();
        
    } else if(e.property == "rtnVal") {
        if(e.newValue) {
            rtnVal = e.newValue;
        }
    }
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 대상자 목록
 */
function onComGridBtn3Insert(e){

    var selIdx = app.lookup("grdCaseTrprList").getSelectedRowIndex();

    var orgResrceNo = app.lookup("dsDetailInfo").getValue(0, "ORG_RESRCE_NO");
    var resrceNo    = app.lookup("dsDetailInfo").getValue(0, "RESRCE_NO");

    if(orgResrceNo != resrceNo) {
        app.lookup("dsCaseTrprList").setValue(selIdx, "SRVC_PVSN_NO", "");      //서비스제공번호
    } else {
        app.lookup("dsCaseTrprList").setValue(selIdx, "SRVC_PVSN_NO", sPvsnNo); //서비스제공번호
    }

    app.lookup("dsCaseTrprList").setValue(selIdx, "RESRCE_NO", sResrceNo);      //자원번호

    setDsCaseTrprRowCnt();
}

/*
 * 사용자 정의 컨트롤에서 restore 이벤트 발생 시 호출.
 * 취소 클릭 이벤트
 * 대상자 목록
 */
function onComGridBtn3Restore(e){
    
    //사례대상자목록 취소버튼 이벤트(마지막 저장시점으로 변경)
    var vcGrdList = app.lookup("grdCaseTrprList");
    
    if (util.Grid.isModified(app, "grdCaseTrprList", "CRM", function() {
        // 확인 동작
        vcGrdList.dataSet.revert();
        
        // 데이터를 복원하고 취소, 목록 등 기능처리
        setDsCaseTrprRowCnt();
        
    }, function() {
        // 취소 동작
    })) return false;
    else {
        setDsCaseTrprRowCnt();
    }
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmParam");
}

/*
 * "대상자 정보" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){

    var btn3 = e.control;

    var detailUrl    = "app/itgcm/bizcmmns/popup/trprInqInsertPop";
    var detailTtile  = "대상자 정보"
    var type         = "CREATE";  // 화면속성 설정 
    var voInitValue  = {"type" : type};

    util.Dialog.open(app, detailUrl, detailTtile, 1200, 1000, function(e){

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)){}
        
    }, voInitValue);    
}

/*
 * "원스크린" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){

    var btn2 = e.control;

    var selIdx = app.lookup("grdCaseTrprList").getSelectedRowIndex();
    if(selIdx < 0) {
        util.Msg.alert(app, "대상자를 선택해주세요.");
        return false;
    }

    var sendValue = {"TRPR_INFO_NO" : util.Grid.getCellValue(app, "grdCaseTrprList", "TRPR_INFO_NO", selIdx)};

    util.Dialog.open(app, "app/itgcm/pop/itgcm_sc_pop_008", "원스크린", 1200, 760, function() {}, sendValue);
    
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    // 프리폼 필수값 유효성 체크 (저장 confirm 전에 체크)
    if (!util.validate(app, "grpSrvcGrPvsnInfo")) return false; // 실행상세

    if (ValueUtil.isNull(app.lookup("txaSrvcPvsnCn").value)) {
        util.Msg.alert(app, "서비스제공내용은(는) 필수 입력 항목입니다.", "", function(e) {
            app.lookup("txaSrvcPvsnCn").focus();
        });

        return false;
    }

    var sSrvcExcnBizNo = app.lookup("dsDetailInfo").getValue(0, "SRVC_EXCN_BIZ_NO"); //서비스실행사업번호
    var sSrvcExcnBizNm = app.lookup("dsDetailInfo").getValue(0, "SRVC_EXCN_BIZ_NM"); //서비스실행사업명

    if(sSrvcExcnBizChcPsbltyYn == "Y") {
        if(ValueUtil.isNull(sSrvcExcnBizNo) || ValueUtil.isNull(sSrvcExcnBizNm)) {
            util.Msg.alert(app, "서비스실행사업을 선택해주십시요.");
            return false;
        }
    }

    // 미지원/삭제 코드 선택 확인
    var bFlag = true;
    var sMsg  = "";

    var comList = AppUtil.getComponentList(app, "grpData", ["combobox","radiobutton"]);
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
    
    if(untTaskwk == "U03"){
        var dsDetailInfo = app.lookup("dsDetailInfo");
        var srtDt = dsDetailInfo.getValue(0, "SRVC_PVSN_BGNG_YMD");
        var endDt = dsDetailInfo.getValue(0, "SRVC_PVSN_END_YMD");
        if(ValueUtil.fixNumber(endDt) - ValueUtil.fixNumber(srtDt) > 9999){
            util.Msg.alert(app, "자원제공기간은 최장 1년 까지만 입력이 가능 합니다.");
            return false;
        }
    }
    
    if(!bFlag) {
        util.Msg.alert(app, sMsg);
        return false;
    }

    var dsCaseTrprList = app.lookup("dsCaseTrprList");
    if(dsCaseTrprList.getRowCount() == 0) {
        util.Msg.alert(app, "대상자목록을 입력해주십시요.");
        return false;
    } else {
        if(dsCaseTrprList.getRowCount() == dsCaseTrprList.getRowStatedCount(cpr.data.tabledata.RowState.DELETED)) {
            util.Msg.alert(app, "대상자목록을 입력해주십시요.");
            return false;
        }            
    }

    if (!util.validate(app, "grpCaseTrprList")) return false; // 대상자 목록
    
    /* 사례대상자명 입력 후 저장가능 유효성 체크 추가 (사례관리번호 null 방지)*/
    for(var i=0; i<dsCaseTrprList.getRowCount(); i++){
        var caseMngNo = dsCaseTrprList.getValue(i, "CASE_MNG_NO");
        if(caseMngNo == '' || caseMngNo == null){
            var trprNm = dsCaseTrprList.getValue(i, "TRPR_NM");
            
            util.Msg.alert(app, ( trprNm + " 사례대상자명은 사례대상자 검색목록에서 선택되지 않았습니다.\n 사례대상자 팝업에서 대상자를 선택 후 저장을 해주시기 바랍니다."), null, function(){
                
            }, "사례대상자목록");            
            return false;
        }
    }

    var sEndDate = app.lookup("cmnDaterangePicker1").endDate;

    var sMsg      = "";
    var bCheckVal = true;

    for(var i=0; i<dsCaseTrprList.getRowCount(); i++) {
        var nRowType     = dsCaseTrprList.getRowState(i);

        var sDdlnYm      = dsCaseTrprList.getValue(i, "DDLN_YM");       //마감년월
        var sDdlnCrtrYmd = dsCaseTrprList.getValue(i, "DDLN_CRTR_YMD"); //마감기준년월
        var sCaseTrmnYmd = dsCaseTrprList.getValue(i, "CASE_TRMN_YMD"); //사례종결일자

        if(!ValueUtil.isNull(sCaseTrmnYmd)) {
            if(nRowType == cpr.data.tabledata.RowState.DELETED || nRowType == cpr.data.tabledata.RowState.INSERTED) {
                var sRowTypeNm = "";
                if(nRowType == cpr.data.tabledata.RowState.DELETED) {
                    sRowTypeNm = "삭제";
                } else {
                    sRowTypeNm = "등록";
                }

                if(ValueUtil.isNull(sMsg)) {
                    sMsg = (i+1) + "번째 대상자(" + dsCaseTrprList.getValue(i, "TRPR_NM") + ")의 사례가 종결되어 " + sRowTypeNm + "이(가) 불가능합니다.";
                } else {
                    sMsg = sMsg + "\n" + (i+1) + "번째 대상자(" + dsCaseTrprList.getValue(i, "TRPR_NM") + ")의 사례가 종결되어 " + sRowTypeNm + "이(가) 불가능합니다.";
                }
            }
        } else {
            if(!ValueUtil.isNull(sDdlnCrtrYmd)) {
                //1.마감기준일자 vs 당일 비교
                if(sDdlnCrtrYmd > vsToday) {
                    if(sEndDate.substring(0,6) < sDdlnYm) {
                        if(ValueUtil.isNull(sMsg)) {
                            sMsg = (i+1) + "번째 대상자(" + dsCaseTrprList.getValue(i, "TRPR_NM") + ")";
                        } else {
                            sMsg = sMsg + "\n" + (i+1) + "번째 대상자(" + dsCaseTrprList.getValue(i, "TRPR_NM") + ")";
                        }

                        bCheckVal = false;
                    }
                } else {
                    if(sEndDate.substring(0,6) <= sDdlnYm) {
                        if(ValueUtil.isNull(sMsg)) {
                            sMsg = (i+1) + "번째 대상자(" + dsCaseTrprList.getValue(i, "TRPR_NM") + ")";
                        } else {
                            sMsg = sMsg + "\n" + (i+1) + "번째 대상자(" + dsCaseTrprList.getValue(i, "TRPR_NM") + ")";
                        }

                        bCheckVal = false;
                    }
                }

                if(!bCheckVal) {
                    if(nRowType == cpr.data.tabledata.RowState.DELETED) {
                        sMsg = sMsg + "의 월마감이 완료되어 삭제가 불가능합니다.";
                    } else {
                        sMsg = sMsg + "의 마감년월을 확인하시기 바랍니다.";
                    }
                }
            }    
        }
    }
    if(!ValueUtil.isNull(sMsg)) {
        util.Msg.alert(app, sMsg);
        return false;
    }

    var dsExcnSrvcBizClList = app.lookup("dsExcnSrvcBizClList");
    for(var i = 0; i < dsExcnSrvcBizClList.getRowCount(); i++){
        var excnDetaiaBizNo = dsExcnSrvcBizClList.getValue(i, "EXCN_SRVC_DETAIA_BIZ_NO");
        if(ValueUtil.isNull(excnDetaiaBizNo)){
            util.Msg.alert(app, "실행서비스 사업분류 목록에서\n실행서비스 세부사업명을 선택해주십시요.");
            return false;
        }
    }

    if(app.lookup("dsDetailInfo").getValue(0, "SRVC_TYPE_SE_CD") == "04") {
        if(untTaskwk == 'U09' || untTaskwk == 'U10'){
            if (!util.validate(app, "grpSrvcGrPvsnProgMainList")) return false; // 프로그램 목록
        }
    } 
    
    for(var i = 0; i < dsExcnSrvcBizClList.getRowCount(); i++){
        if(ValueUtil.isNull(dsExcnSrvcBizClList.getValue(i, "RESRCE_NO"))){
            dsExcnSrvcBizClList.setValue(i, "RESRCE_NO", app.lookup("dsDetailInfo").getValue(0, "RESRCE_NO"));    
        }
    }
    
    app.lookup("dmParam").clear();

    //첨부파일 저장 실행
    var objMultifileupload = app.lookup("cmnMultifileupload"); //첨부파일
    objMultifileupload.send(function(){

        if(objMultifileupload.getFileList().length == 0) {
            app.lookup("dsDetailInfo").setValue(0, "ATFINO", "");
        }

        //저장이벤트 실행
        util.Submit.send(app, "subSrvcGrPvsnSave", function(pbSuccess){
            if(pbSuccess){
                util.Msg.alert(app, "저장 되었습니다.");

                setDtlCrud("READ");
                app.lookup("dmParam").setValue("UNT_TASKWK_SE_CD", untTaskwk);

                doList("save");
            }
        });        
    });
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){

    setDtlCrud("UPDATE");

    app.lookup("comsearchinput2").focus();
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){

    var sMsg      = "";
    var bCheckVal = true;

    var dsCaseTrprList = app.lookup("dsCaseTrprList");

    var sEndDate = app.lookup("cmnDaterangePicker1").endDate;

    for(var i=0; i<dsCaseTrprList.getRowCount(); i++) {
        var sDdlnYm      = dsCaseTrprList.getValue(i, "DDLN_YM");       //마감년월
        var sDdlnCrtrYmd = dsCaseTrprList.getValue(i, "DDLN_CRTR_YMD"); //마감기준년월
        var sCaseTrmnYmd = dsCaseTrprList.getValue(i, "CASE_TRMN_YMD"); //사례종결일자

        if(!ValueUtil.isNull(sCaseTrmnYmd)) {
            if(ValueUtil.isNull(sMsg)) {
                sMsg = (i+1) + "번째 대상자(" + dsCaseTrprList.getValue(i, "TRPR_NM") + ")의 사례가 종결되어 삭제가 불가능합니다.";
            } else {
                sMsg = sMsg + "\n" + (i+1) + "번째 대상자(" + dsCaseTrprList.getValue(i, "TRPR_NM") + ")의 사례가 종결되어 삭제가 불가능합니다.";
            }
        } else {
            //1.마감기준일자 vs 당일 비교
            if(sDdlnCrtrYmd > vsToday) {
                if(sEndDate.substring(0,6) < sDdlnYm) {
                    if(ValueUtil.isNull(sMsg)) {
                        sMsg = (i+1) + "번째 대상자(" + dsCaseTrprList.getValue(i, "TRPR_NM") + ")";
                    } else {
                        sMsg = sMsg + "\n" + (i+1) + "번째 대상자(" + dsCaseTrprList.getValue(i, "TRPR_NM") + ")";
                    }

                    bCheckVal = false;
                }
            } else {
                if(sEndDate.substring(0,6) <= sDdlnYm) {
                    if(ValueUtil.isNull(sMsg)) {
                        sMsg = (i+1) + "번째 대상자(" + dsCaseTrprList.getValue(i, "TRPR_NM") + ")";
                    } else {
                        sMsg = sMsg + "\n" + (i+1) + "번째 대상자(" + dsCaseTrprList.getValue(i, "TRPR_NM") + ")";
                    }

                    bCheckVal = false;
                }
            }
            
            if(!bCheckVal) {
                sMsg = sMsg + "의 월마감이 완료되어 삭제가 불가능합니다.";
            }
        }
    }
    if(!ValueUtil.isNull(sMsg)) {
        util.Msg.alert(app, sMsg);
        return false;
    }

    util.Msg.confirm(app, "CRM-M002", null, function() {
        app.lookup("dsDetailInfo")  .setRowStateAll(cpr.data.tabledata.RowState.DELETED);
        app.lookup("dsCaseTrprList").setRowStateAll(cpr.data.tabledata.RowState.DELETED);
        
        if(app.lookup("dsDetailInfo").getValue(0, "SRVC_TYPE_SE_CD") == "04") {
            if(app.lookup("dsProgramList").getRowCount() > 0) {
                app.lookup("dsProgramList").setRowStateAll(cpr.data.tabledata.RowState.DELETED);
            }
        }

        util.Submit.send(app, "subSrvcGrPvsnDelete", function(pbSuccess){
            if(pbSuccess){
                util.Msg.alert(app, "INF-M000", "삭제 되었습니다.", function() {
                    if(typeof rtnVal == "function") {
                        rtnVal();
                    }

                    /** @type cpr.controls.MDIFolder */
                    var mdiCn = app.getRootAppInstance().lookup("mdiCn");
                    var appId = app.id;
                    if(appId.indexOf("$") > -1) {
                        appId = appId.substring(0, appId.lastIndexOf("$"));
                    }

                    var vcFindItem = mdiCn.findItemWithAppID(appId);
                    mdiCn.close(vcFindItem);
                });
            }
        });
    }, function() {
        // 취소 동작
        return false;
    }, "삭제확인");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){

    //사례대상자목록 Dataset 수정전 상태로 원복 
    var dsCaseTrprList = app.lookup("dsCaseTrprList");
    var dsProgramList  = app.lookup("dsProgramList");
    var dsDetailInfo   = app.lookup("dsDetailInfo");

    if (util.Grid.isModified(app, "grdCaseTrprList", "CRM", function() {
        // 확인 동작
        dsCaseTrprList.revert();
        dsProgramList .revert();
        dsDetailInfo  .revert();

        if(msCrudType != "CREATE") {
            setDtlCrud("READ");
        } else {
            setDtlCrud("CREATE");
        }

        // 데이터를 복원하고 취소, 목록 등 기능처리
        setDsCaseTrprRowCnt();
        setDsProgramRowCnt();

    }, function() {
        // 취소 동작
    })) return false;

    else {
        dsCaseTrprList.revert();
        dsProgramList .revert();
        dsDetailInfo  .revert();

        if(msCrudType != "CREATE") {
            setDtlCrud("READ");
        } else {
            setDtlCrud("CREATE");
        }

        setDsCaseTrprRowCnt();
        setDsProgramRowCnt();      
    }
}

/*
 * 그리드에서 before-insert 이벤트 발생 시 호출.
 * Grid의 행이 추가되기 전에 발생하는 이벤트.
 */
function onGrdListBeforeInsert(e){
    
    var vaRowStateIndices = util.Grid.getRowStatedIndices(app, "grdCaseTrprList", cpr.data.tabledata.RowState.INSERTED);
    
    // 신규행 존재시 신규행 추가 방지
    if(vaRowStateIndices.length > 0){
//        util.Msg.alert(app, "이미 작성중인 대상자 목록이 있습니다.");
//        e.preventDefault();        
    }    
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){

	// 그리드 데이터 변경사항 체크
	if (util.Grid.isModified(app, "grdId", "CRM")) {
		return false;
	}

	// 조회조건 유효성 체크
	if(!util.validate(app, "grpSearch")) return false;
	
	doList();
}

/*
 * 서치 인풋에서 dblclick 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 더블 클릭할 때 발생하는 이벤트.
 */
//function onSipb1Dblclick(e){
//    /** 
//     * @type cpr.controls.ComboBox
//     */
//    var cmb10 = app.lookup("cmb10");
//    var cmb10Value = cmb10.value;
//
//    if(cmb10Value == "04"){
//        var selIdx    = app.lookup("grdList").getSelectedRow();
////        console.log(selIdx);
//        var vnRowData = selIdx.getRowData();
////        console.log(vnRowData);
//        util.Dialog.open(app, "app/exam/demo/ijuMng/ijuMngAttendancePop2", "출석현황 팝업", 840, 340, function(){}, {data:vnRowData
//            
//        });
//    }
//    
//}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComsearchinput2Search(e){
    
    //자원제공서비스검색
    var voInitValue = { "SRVC_YR"         : vsToday.substring(0,4),
                        "GR_TRGT_SRVC_YN" : "Y" };

    if(msCrudType != "READ") {

        util.Dialog.open(app, "app/itgcm/bizcmmns/popup/srvcResrcePop", "자원제공서비스분류 검색", 1280, 610, function(e){

            var dsDetailInfo = app.lookup("dsDetailInfo");
            if(dsDetailInfo.getRowCount() == 0){
                dsDetailInfo.addRow();
            }
            var orgResrceNo  = dsDetailInfo.getValue(0, "RESRCE_NO");
    
            //콜백함수
            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;
    
            if(!ValueUtil.isNull(voReturnVal)){
                var dsDetailInfo = app.lookup("dsDetailInfo");
    
                dsDetailInfo.setValue(0, "RESRCE_NO"                  , voReturnVal["RESRCE_NO"]);        //자원번호
                dsDetailInfo.setValue(0, "RESRCE_NM"                  , voReturnVal["PVSN_RESRCE_NM"]);   //자원제공서비스명 
                dsDetailInfo.setValue(0, "SRVC_PVSN_BGNG_YMD"         , voReturnVal["PVSN_BGNG_YMD"]);    //제공시작일자
                dsDetailInfo.setValue(0, "SRVC_PVSN_END_YMD"          , voReturnVal["PVSN_END_YMD"]);     //제공종료일자
                dsDetailInfo.setValue(0, "RSFR_INST_NO"               , voReturnVal["RSFR_INST_NO"]);     //자원제공주체번호
                dsDetailInfo.setValue(0, "RSFR_INST_NM"               , voReturnVal["RSFR_INST_NM"]);     //자원제공주체명
                dsDetailInfo.setValue(0, "SRVC_TYPE_SE_CD"            , voReturnVal["SRVC_TYPE_SE_CD"]);  //서비스유형구분코드
                dsDetailInfo.setValue(0, "SRVC_EXCN_BIZ_CHC_PSBLTY_YN", sSrvcExcnBizChcPsbltyYn);         //서비스실행사업선택가능여부
                dsDetailInfo.setValue(0, "SRVC_GR_PVSN_YN"            , "Y");                             //서비스집단제공여부
                // 2023.04.11[응용3팀-이상훈] 상담자원 구분을 위해 리턴값 추가
                dsDetailInfo.setValue(0, "SRVC_RESRCE_LCLAS_SE_CD"    , voReturnVal["SRVC_RESRCE_LCLAS_SE_CD"]);//서비스자원대분류구분코드
    
                if(sSrvcExcnBizChcPsbltyYn == "Y") {
                    dsDetailInfo.setValue(0, "SRVC_EXCN_BIZ_NO"       , voReturnVal["SRVC_EXCN_BIZ_NO"]); //서비스실행사업번호
                    dsDetailInfo.setValue(0, "SRVC_EXCN_BIZ_NM"       , voReturnVal["SRVC_EXCN_BIZ_NM"]); //서비스실행사업명
                }
    
                sResrceNo = voReturnVal["RESRCE_NO"]; //자원번호
    
                sProgListInqSe = "1";
                onCmbPvsnServiceTypeSelectionChange();
    
                caseTrprList(sSrvcExcnBizChcPsbltyYn == "Y" ? voReturnVal["SRVC_EXCN_BIZ_NO"] : "");
    
//                if(app.lookup("dsCaseTrprList").getRowCount() > 0) {
//                    for(var i=0; i<app.lookup("dsCaseTrprList").getRowCount(); i++) {
//                        app.lookup("dsCaseTrprList").setValue(i, "RESRCE_NO", sResrceNo);
//    
//                        if(!ValueUtil.isNull(orgResrceNo) && orgResrceNo != voReturnVal["RESRCE_NO"]) {
//                            app.lookup("dsCaseTrprList").setValue(i, "SRVC_PVSN_NO", "");
//                            app.lookup("dsCaseTrprList").setRowState(i, cpr.data.tabledata.RowState.INSERTED);
//                        }
//                    }
//                }
    
                if(app.lookup("dsProgramList").getRowCount() > 0) {
                    for(var i=0; i<app.lookup("dsProgramList").getRowCount(); i++) {
                        app.lookup("dsProgramList").setValue(i, "RESRCE_NO", sResrceNo);
    
                        if(!ValueUtil.isNull(orgResrceNo) && orgResrceNo != voReturnVal["RESRCE_NO"]) {
                            app.lookup("dsProgramList").setValue(i, "SRVC_PVSN_NO", "");
                        }
                    }
                }
    
                util.Control.redraw(app, "grpSrvcGrPvsnInfo");
            }

        }, voInitValue);
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onIpbPicNmSearch2(e){

    var initValue = { "LINK_UNT_TASKWK_SE_CD" : untTaskwk };

    if(msCrudType != "READ") {

        //종사자(담당자)검색
        util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자검색", 1200, 670, function(e) {
    
            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;
    
            if(!ValueUtil.isNull(voReturnVal)){
                var dsDetailInfo = app.lookup("dsDetailInfo");
    
                dsDetailInfo.setValue(0, "PIC_NM"      , voReturnVal.getValue("FLNM"));      //종사자명(FLNM_ENCPT)9
                dsDetailInfo.setValue(0, "PIC_NO"      , voReturnVal.getValue("MEMBER_NO")); //종사자번호(MEMBER_NO)
                dsDetailInfo.setValue(0, "TKCG_INST_NO", voReturnVal.getValue("INST_NO"));   //기관번호(INST_NO)
                dsDetailInfo.setValue(0, "TKCG_INST_NM", voReturnVal.getValue("INST_NM"));   //기관명(INST_NM)
    
                util.Control.redraw(app, "grpSrvcGrPvsnInfo");
            }
        }, initValue);        
    }
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onProgramList(){
    
    //프로그램 목록조회
    var resrceNo = util.DataSet.getValue(app, "dsDetailInfo", 0, "RESRCE_NO");
    var pvsnNo   = util.DataSet.getValue(app, "dsDetailInfo", 0, "SRVC_PVSN_NO");
    var svcType  = util.DataSet.getValue(app, "dsDetailInfo", 0, "SRVC_TYPE_SE_CD");

    if(resrceNo != "" || pvsnNo != "") {
        util.DataMap.setValue(app, "dmParam", "RESRCE_NO"   , resrceNo);        
        util.DataMap.setValue(app, "dmParam", "SRVC_PVSN_NO", sProgListInqSe == "1" ? "" : pvsnNo);

        util.DataSet.clear(app, "dsProgramList");

        //조회 서브미션 호출
        util.Submit.send(app, "subProgramList", function(pbSuccess) { 
            if (pbSuccess) {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                
                if(pvsnNo == "" || sProgListInqSe == "1") {
                    for(var i=0; i<app.lookup("dsProgramList").getRowCount(); i++) {
                        app.lookup("dsProgramList").setRowState(i, cpr.data.tabledata.RowState.INSERTED);
                    }
                }
            }

            util.Control.redraw(app, "grpSrvcGrPvsnProgMainList");
        });
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbPvsnServiceTypeSelectionChange(e){
    
    var cmbPvsnServiceType = app.lookup("cmbPvsnServiceType");
    var vsSeltVal          = cmbPvsnServiceType.value;  
    var resrceLclas    = app.lookup("dsDetailInfo").getValue(0, "SRVC_RESRCE_LCLAS_SE_CD");
    
    if(ValueUtil.isNull(vsSeltVal)) return false;
    
    // 서비스 유형이 프로그램일 경우
    // 2023.04.11[응용3팀-이상훈] 프로그램(SRVC_TYPE_SE_CD:"04") 중 상담자원(SRVC_RESRCE_LCLAS_SE_CD:"01") 제외
    if (vsSeltVal == "04" && resrceLclas != "01") {
        /* 2023-03-22 사례계획과일괄등록과 집단서비스등록에서 u09, u10 일때만 프로그램이 표시되도록 함*/        
        if(untTaskwk == 'U09' || untTaskwk == 'U10'){        
            util.Control.setVisible(app, true, "grpSrvcGrPvsnProgMainList");
            onProgramList();
        } else {
            util.Control.setVisible(app, false, "grpSrvcGrPvsnProgMainList");
            util.DataSet.clear(app, "dsProgramList");
        }
    } else {
        util.Control.setVisible(app, false, "grpSrvcGrPvsnProgMainList");
        util.DataSet.clear(app, "dsProgramList");
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 * 프로그램목록
 */
function onComSearchInput1Search(e){
    
    if (app.lookup("dsDetailInfo").getValue(0, "APRV_STTS_SE_CD") != "2"){
        util.Msg.alert(app,"자원변경요청이 승인되지 않았습니다.\n자원 승인을 먼저 진행해 주세요.");
        return;
    }

    var resrceNo    = util.DataSet.getValue(app, "dsDetailInfo", 0, "RESRCE_NO");
    var voInitValue = {"RESRCE_NO" : resrceNo};
    var voDataSet   = app.lookup("dsProgramList");

    var rowState = voDataSet.getRowState(util.Grid.getIndex(app, "grdSrvcGrPvsnProgMainList"));
    if(rowState == cpr.data.tabledata.RowState.INSERTED) {

        //프로그램조회
        util.Dialog.open(app, "app/itgcm/bizcmmns/popup/progrmInqPop", "프로그램조회", 1152, 648, function(e){

            //콜백함수        
            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;

            if(!ValueUtil.isNull(voReturnVal)){
                if(resrceNo != voReturnVal["RESRCE_NO"]) {
                    util.Msg.alert(app, "선택한 프로그램의 자원이 자원제공서비스과 동일하지 않습니다.");
                    return;
                }

                for(var i=0; i<voDataSet.getRowCount(); i++) {
                    var sProgrmNo = voDataSet.getValue(i, "PROGRM_NO");

                    if(sProgrmNo == voReturnVal["PROGRM_NO"]) {
                        util.Msg.alert(app, "동일한 프로그램이 존재합니다.\n다시 선택해주십시요.");
                        return;
                    }            
                }

                var selIdx = util.Grid.getIndex(app, "grdSrvcGrPvsnProgMainList");

                util.DataSet.setValue(app, "dsProgramList", selIdx, "RESRCE_NO"              , voReturnVal["RESRCE_NO"]);               //자원번호
                util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_NO"              , voReturnVal["PROGRM_NO"]);               //프로그램번호
                util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_TTL_NM"          , voReturnVal["PROGRM_TTL_NM"]);           //프로그램제목명
                util.DataSet.setValue(app, "dsProgramList", selIdx, "EDU_PROGRM_SE_CD"       , voReturnVal["EDU_PROGRM_SE_CD"]);        //교육프로그램구분코드
                util.DataSet.setValue(app, "dsProgramList", selIdx, "SRVC_RESRCE_LCLAS_SE_CD", voReturnVal["SRVC_RESRCE_LCLAS_SE_CD"]); //자원제공서비스대분류구분코드
                util.DataSet.setValue(app, "dsProgramList", selIdx, "SRVC_RESRCE_MLSFC_SE_CD", voReturnVal["SRVC_RESRCE_MLSFC_SE_CD"]); //자원제공서비스중분류구분코드
                util.DataSet.setValue(app, "dsProgramList", selIdx, "SRVC_RESRCE_SCLAS_SE_CD", voReturnVal["SRVC_RESRCE_SCLAS_SE_CD"]); //자원제공서비스소분류구분코드
                util.DataSet.setValue(app, "dsProgramList", selIdx, "SRVC_RESRCE_DTL_SE_CD"  , voReturnVal["SRVC_RESRCE_DTL_SE_CD"]);   //자원제공서비스상세구분코드
                util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_DSCRP_CN"        , voReturnVal["PROGRM_DSCRP_CN"]);         //프로그램설명내용
                util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_DGSTFN_CN"       , voReturnVal["PROGRM_DGSTFN_CN"]);        //프로그램만족도내용
                util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_CN"              , voReturnVal["PROGRM_CN"]);               //프로그램내용
                util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_BGNG_YMD"        , voReturnVal["PROGRM_BGNG_YMD"]);         //프로그램시작일자
                util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_END_YMD"         , voReturnVal["PROGRM_END_YMD"]);          //프로그램종료일자    
                util.DataSet.setValue(app, "dsProgramList", selIdx, "PROGRM_SUM_HR"          , voReturnVal["PROGRM_SUM_HR"]);           //프로그램합계시간    
                util.DataSet.setValue(app, "dsProgramList", selIdx, "DEL_YN"                 , voReturnVal["DEL_YN"]);                  //삭제여부

                util.Control.redraw(app, "grpSrvcGrPvsnProgMainList");
            }

        }, voInitValue);
    }
}

/*
 * "집단제공계획불러오기" 버튼(btnCallPlanHstr)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCallPlanHstrClick(e){

    var btnCallPlanHstr = e.control;

    var detailUrl   = "app/itgcm/bizcmmns/popup/srvcGrPvsnPlanPop";
    var datailTitle = "서비스집단제공계획이력 불러오기";
    var voInitValue = {"UNT_TASKWK_SE_CD" : untTaskwk,
                        "SRVC_EXCN_BIZ_CHC_PSBLTY_YN" : sSrvcExcnBizChcPsbltyYn};

    util.Dialog.open(app, detailUrl, datailTitle, 1200, 560, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if (!ValueUtil.isNull(voReturnVal)) {
            var dsDetailInfo = app.lookup("dsDetailInfo");
            if(dsDetailInfo.getRowCount() == 0) {
                dsDetailInfo.insertRow(0);
            }

            dsDetailInfo.setValue(0, "RESRCE_NO"                  , voReturnVal["RESRCE_NO"]);             //자원번호
            dsDetailInfo.setValue(0, "RESRCE_NM"                  , voReturnVal["RESRCE_NM"]);             //자원명
            dsDetailInfo.setValue(0, "SRVC_TYPE_SE_CD"            , voReturnVal["SRVC_TYPE_SE_CD"]);       //서비스유형구분코드
            dsDetailInfo.setValue(0, "SRVC_PVSN_BGNG_YMD"         , voReturnVal["PVSN_PRNMNT_BGNG_YMD"]);  //제공예정시작일자
            dsDetailInfo.setValue(0, "SRVC_PVSN_END_YMD"          , voReturnVal["PVSN_PRNMNT_END_YMD"]);   //제공예정종료일자
            dsDetailInfo.setValue(0, "SRVC_PVSN_BGNG_HR"          , voReturnVal["PVSN_PRNMNT_BGNG_HR"]);   //제공예정시작시간
            dsDetailInfo.setValue(0, "SRVC_PVSN_END_HR"           , voReturnVal["PVSN_PRNMNT_END_HR"]);    //제공예정종료시간
            dsDetailInfo.setValue(0, "RSFR_INST_NO"               , voReturnVal["RSFR_INST_NO"]);          //자원제공주체번호
            dsDetailInfo.setValue(0, "RSFR_INST_NM"               , voReturnVal["RSFR_INST_NM"]);          //자원제공주체명
            dsDetailInfo.setValue(0, "PIC_NO"                     , voReturnVal["PIC_NO"]);                //담당자번호
            dsDetailInfo.setValue(0, "PIC_NM"                     , voReturnVal["PIC_NM"]);                //담당자명
            dsDetailInfo.setValue(0, "TKCG_INST_NO"               , voReturnVal["TKCG_INST_NO"]);          //담당기관번호
            dsDetailInfo.setValue(0, "TKCG_INST_NM"               , voReturnVal["TKCG_INST_NM"]);          //담당기관명
            dsDetailInfo.setValue(0, "SRVC_PVSN_CN"               , voReturnVal["SRVC_GOAL_CN"]);          //서비스제공내용
            dsDetailInfo.setValue(0, "SRVC_PVSN_TTL_NM"           , voReturnVal["SRVC_GOAL_TTL_NM"]);      //서비스제공제목명
            dsDetailInfo.setValue(0, "SRVC_EXCN_BIZ_NO"           , sSrvcExcnBizChcPsbltyYn == "Y" ? voReturnVal["SRVC_EXCN_BIZ_NO"] : ""); //서비스실행사업번호
            dsDetailInfo.setValue(0, "SRVC_EXCN_BIZ_NM"           , sSrvcExcnBizChcPsbltyYn == "Y" ? voReturnVal["SRVC_EXCN_BIZ_NM"] : ""); //서비스실행사업명
            dsDetailInfo.setValue(0, "SRVC_EXCN_BIZ_CHC_PSBLTY_YN", sSrvcExcnBizChcPsbltyYn);              //서비스실행사업선택가능여부
            dsDetailInfo.setValue(0, "SRVC_GR_PVSN_YN"            , "Y");                                  //서비스집단제공여부

            sResrceNo = voReturnVal["RESRCE_NO"]; //자원번호

            sProgListInqSe = "1";
            onCmbPvsnServiceTypeSelectionChange();

            //사례대상자조회 서브미션 호출
            var dsPlanCaseTrprList = app.lookup("dsPlanCaseTrprList");
            var dsCaseTrprList     = app.lookup("dsCaseTrprList");

            dsPlanCaseTrprList.clear();
            dsCaseTrprList    .clear();

            var dmParam = app.lookup("dmParam");
            dmParam.setValue("SRVC_PVSN_PLAN_NO", voReturnVal["SRVC_PVSN_PLAN_NO"]);
            dmParam.setValue("UNT_TASKWK_SE_CD" , untTaskwk);

            util.Submit.send(app, "subPlanCaseTrprList", function(pbSuccess){
                if(pbSuccess) {

                    dsPlanCaseTrprList.copyToDataSet(dsCaseTrprList, "CASE_PRGRS_STTS_TYPE_SE_CD == '01'");

                    for(var i=0; i<dsCaseTrprList.getRowCount(); i++) {
                        dsCaseTrprList.setRowState(i, cpr.data.tabledata.RowState.INSERTED);
                    }
                }

                setDsCaseTrprRowCnt();

                util.Control.redraw(app, "grpSrvcGrPvsnInfo");
                util.Control.redraw(app, "grpCaseTrprList");
            });
        }
    }, voInitValue);    
}

/*
 * "집단제공불러오기" 버튼(btnCallExcnHstr)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCallExcnHstrClick(e){

    var btnCallExcnHstr = e.control;

    var detailUrl   = "app/itgcm/bizcmmns/popup/srvcGrPvsnPop";
    var datailTitle = "서비스집단제공이력 불러오기";
    var voInitValue = {"UNT_TASKWK_SE_CD" : untTaskwk,
                        "SRVC_EXCN_BIZ_CHC_PSBLTY_YN" : sSrvcExcnBizChcPsbltyYn};

    util.Dialog.open(app, detailUrl, datailTitle, 1200, 560, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if (!ValueUtil.isNull(voReturnVal)) {
            var dsDetailInfo = app.lookup("dsDetailInfo");
            if(dsDetailInfo.getRowCount() == 0) {
                dsDetailInfo.insertRow(0);
            }

            dsDetailInfo.setValue(0, "RESRCE_NO"                  , voReturnVal["RESRCE_NO"]);              //자원번호
            dsDetailInfo.setValue(0, "RESRCE_NM"                  , voReturnVal["RESRCE_NM"]);              //자원명
            dsDetailInfo.setValue(0, "SRVC_TYPE_SE_CD"            , voReturnVal["SRVC_TYPE_SE_CD"]);        //서비스유형구분코드            
            dsDetailInfo.setValue(0, "SRVC_PVSN_BGNG_YMD"         , voReturnVal["SRVC_PVSN_BGNG_YMD"]);     //서비스제공시작일자
            dsDetailInfo.setValue(0, "SRVC_PVSN_END_YMD"          , voReturnVal["SRVC_PVSN_END_YMD"]);      //서비스제공종료일자
            dsDetailInfo.setValue(0, "SRVC_PVSN_BGNG_HR"          , voReturnVal["SRVC_PVSN_BGNG_HR"]);      //서비스제공시작시간
            dsDetailInfo.setValue(0, "SRVC_PVSN_END_HR"           , voReturnVal["SRVC_PVSN_END_HR"]);       //서비스제공종료시간
            dsDetailInfo.setValue(0, "SRVC_PVSN_MTHD_SE_CD"       , voReturnVal["SRVC_PVSN_MTHD_SE_CD"]);   //서비스제공방법구분코드            
            dsDetailInfo.setValue(0, "RSFR_INST_NO"               , voReturnVal["RSFR_INST_NO"]);           //자원제공주체번호
            dsDetailInfo.setValue(0, "RSFR_INST_NM"               , voReturnVal["RSFR_INST_NM"]);           //자원제공주체명            
            dsDetailInfo.setValue(0, "PIC_NO"                     , voReturnVal["PIC_NO"]);                 //담당자번호
            dsDetailInfo.setValue(0, "PIC_NM"                     , voReturnVal["PIC_NM"]);                 //담당자명
            dsDetailInfo.setValue(0, "TKCG_INST_NO"               , voReturnVal["TKCG_INST_NO"]);           //담당기관번호
            dsDetailInfo.setValue(0, "TKCG_INST_NM"               , voReturnVal["TKCG_INST_NM"]);           //담당기관명
            dsDetailInfo.setValue(0, "SRVC_PVSN_CN"               , voReturnVal["SRVC_PVSN_CN"]);           //서비스제공내용
            dsDetailInfo.setValue(0, "SRVC_PVSN_TTL_NM"           , voReturnVal["SRVC_PVSN_TTL_NM"]);       //서비스목표제목명
            dsDetailInfo.setValue(0, "SRVC_EXCN_BIZ_NO"           , sSrvcExcnBizChcPsbltyYn == "Y" ? voReturnVal["SRVC_EXCN_BIZ_NO"] : ""); //서비스실행사업번호
            dsDetailInfo.setValue(0, "SRVC_EXCN_BIZ_NM"           , sSrvcExcnBizChcPsbltyYn == "Y" ? voReturnVal["SRVC_EXCN_BIZ_NM"] : ""); //서비스실행사업명
            dsDetailInfo.setValue(0, "SRVC_EXCN_BIZ_CHC_PSBLTY_YN", sSrvcExcnBizChcPsbltyYn);               //서비스실행사업선택가능여부
            dsDetailInfo.setValue(0, "SRVC_GR_PVSN_YN"            , "Y");                                   //서비스집단제공여부

            //첨부파일 정보 조회
//            dsDetailInfo.setValue(0, "ATFINO", voReturnVal["ATFINO"]); //첨부파일번호
//            app.lookup("cmnMultifileupload").getFiles();
//            dsDetailInfo.setValue(0, "ATFINO", ""); //첨부파일번호

            sResrceNo = voReturnVal["RESRCE_NO"];   //자원번호
            var sOrgResrceNo = dsDetailInfo.getValue(0, "ORG_RESRCE_NO"); //원자원번호

            sProgListInqSe = "1";
            onCmbPvsnServiceTypeSelectionChange();

            //사례대상자조회 서브미션 호출
            var dsCaseTrprList = app.lookup("dsCaseTrprList");
            dsCaseTrprList.clear();

            var dmParam = app.lookup("dmParam");
            dmParam.setValue("SRVC_PVSN_NO"    , voReturnVal["SRVC_PVSN_NO"]);
            dmParam.setValue("UNT_TASKWK_SE_CD", untTaskwk);
            dmParam.setValue("RESRCE_NO", sResrceNo);

            util.Submit.send(app, "subCaseTrprList", function(pbSuccess){
                if(pbSuccess) {
                    for(var i=dsCaseTrprList.getRowCount(); i>=0; i--) {
                        var sCasePrgrsSttsTypeSeCd = dsCaseTrprList.getValue(i, "CASE_PRGRS_STTS_TYPE_SE_CD");
                        if(sCasePrgrsSttsTypeSeCd != "01") {
                            dsCaseTrprList.realDeleteRow(i);
                        } else {
                            if(!ValueUtil.isNull(sOrgResrceNo) && sResrceNo != sOrgResrceNo) {
                                dsCaseTrprList.setValue(i, "SRVC_PVSN_NO", "");                                       //서비스제공번호
                            } else {
                                dsCaseTrprList.setValue(i, "SRVC_PVSN_NO", dsDetailInfo.getValue(0, "SRVC_PVSN_NO")); //서비스제공번호
                            }
                            dsCaseTrprList.setValue(i, "RESRCE_NO"       , dsDetailInfo.getValue(0, "RESRCE_NO"));    //자원번호
    
                            dsCaseTrprList.setRowState(i, cpr.data.tabledata.RowState.INSERTED);
                        }
                    }
                }

                setDsCaseTrprRowCnt();

                util.Control.redraw(app, "grpSrvcGrPvsnInfo");
                util.Control.redraw(app, "grpCaseTrprList");
            });
        }

    }, voInitValue);
}


/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 프로그램 목록
 */
function onComBtnGrid20Insert(e){
    e.preventDefault();
    
    if (app.lookup("dsDetailInfo").getValue(0, "APRV_STTS_SE_CD") != "2"){
        util.Msg.alert(app,"자원변경요청이 승인되지 않았습니다.\n자원 승인을 먼저 진행해 주세요.");
        return;
    }

    var orgResrceNo = app.lookup("dsDetailInfo").getValue(0, "ORG_RESRCE_NO");
    var resrceNo    = util.DataSet.getValue(app, "dsDetailInfo", 0, "RESRCE_NO");
    
    var voInitValue = {
        "RESRCE_NO" : resrceNo,
        "MULTI_CHC" : true
    };
    var voDataSet   = app.lookup("dsProgramList");

    //프로그램조회
    util.Dialog.open(app, "app/itgcm/bizcmmns/popup/progrmInqPop", "프로그램조회", 1152, 648, function(e){

        //콜백함수        
        var dialog      = e.control;
        /** @type Array */
        var voReturnVals = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVals)){
            for(var idx = 0; idx < voReturnVals.length; idx++){
                var voReturnVal = voReturnVals[idx];
                if(resrceNo != voReturnVal["RESRCE_NO"]) {
                    util.Msg.alert(app, "선택한 프로그램의 자원이 자원제공서비스과 동일하지 않습니다.");
                    return;
                }
    
                for(var i=0; i<voDataSet.getRowCount(); i++) {
                    var sProgrmNo = voDataSet.getValue(i, "PROGRM_NO");
    
                    if(sProgrmNo == voReturnVal["PROGRM_NO"]) {
                        util.Msg.alert(app, "동일한 프로그램이 존재합니다.\n다시 선택해주십시요.");
                        return;
                    }            
                }
            }
            
            voReturnVals = voReturnVals.reverse();
            for(var idx = 0; idx < voReturnVals.length; idx++){
                var voReturnVal = voReturnVals[idx];
                app.lookup("grdSrvcGrPvsnProgMainList").insertRowData(0, false, voReturnVal);
                
                if(orgResrceNo != resrceNo) {
                    app.lookup("dsProgramList").setValue(0, "SRVC_PVSN_NO", "");      //서비스제공번호
                } else {
                    app.lookup("dsProgramList").setValue(0, "SRVC_PVSN_NO", sPvsnNo); //서비스제공번호
                }
            }
            setDsProgramRowCnt();  
            util.Control.redraw(app, "grpSrvcGrPvsnProgMainList");
        }

    }, voInitValue);
}

/*
 * 사용자 정의 컨트롤에서 restore 이벤트 발생 시 호출.
 * 취소 클릭 이벤트
 * 프로그램 목록
 */
function onComBtnGrid20Restore(e){
    
    var comBtnGrid20 = e.control;
    
    //프로그램목록 취소버튼 이벤트(마지막 저장시점으로 변경)
    var vcGrdList = app.lookup("grdSrvcGrPvsnProgMainList");

    if (util.Grid.isModified(app, "grdSrvcGrPvsnProgMainList", "CRM", function() {
        // 확인 동작
        vcGrdList.dataSet.revert();

        // 데이터를 복원하고 취소, 목록 등 기능처리
        setDsProgramRowCnt();
        
    }, function() {
        // 취소 동작
    })) return false;
    else {
        setDsProgramRowCnt();    
    }
}

/*
 * 사용자 정의 컨트롤에서 range-before-value-change 이벤트 발생 시 호출.
 * 기간선택 컴포넌트 before-value-change 이벤트 (e.userData["startDate"], e.userData["endDate"])
 */
function onCmnDaterangePicker1RangeBeforeValueChange(e){

    var cmnDaterangePicker1 = e.control;

    var sEndDate = e.userData["endDate"];

    var sMsg      = "대상자목록의 ";
    var bCheckVal = true;

    var dsCaseTrprList = app.lookup("dsCaseTrprList");
    for(var i=0; i<dsCaseTrprList.getRowCount(); i++) {
        if(dsCaseTrprList.getRowState(i) == cpr.data.tabledata.RowState.DELETED) {
            continue;
        }

        var sDdlnYm      = dsCaseTrprList.getValue(i, "DDLN_YM");       //마감년월
        var sDdlnCrtrYmd = dsCaseTrprList.getValue(i, "DDLN_CRTR_YMD"); //마감기준년월
        var sCaseTrmnYmd = dsCaseTrprList.getValue(i, "CASE_TRMN_YMD"); //사례종결일자

        if(!ValueUtil.isNull(sCaseTrmnYmd)) {
            sMsg = sMsg + (i+1) + "번째 대상자(" + dsCaseTrprList.getValue(i, "TRPR_NM") + ")의 사례가 종결되어 등록이 불가능합니다.";
            util.Msg.alert(app, sMsg);
            return false;
        } else {
            if(!ValueUtil.isNull(sEndDate)) {
                if(!ValueUtil.isNull(sDdlnCrtrYmd)) {
                    //1.마감기준일자 vs 당일 비교
                    if(sDdlnCrtrYmd > vsToday) {
                        if(sEndDate.substring(0,6) < sDdlnYm) {
                            sMsg = sMsg + "\n" + (i+1) + "번째 대상자(" + dsCaseTrprList.getValue(i, "TRPR_NM") + ")";
        
                            bCheckVal = false;
                        }
                    } else {
                        if(sEndDate.substring(0,6) <= sDdlnYm) {
                            sMsg = sMsg + "\n" + (i+1) + "번째 대상자(" + dsCaseTrprList.getValue(i, "TRPR_NM") + ")";
        
                            bCheckVal = false;
                        }
                    }
                }
            }
        }
    }

    if(!bCheckVal) {
        sMsg = sMsg + "\n마감년월을 확인하시기 바랍니다.";
        util.Msg.alert(app, sMsg);
        return false;
    }
}

/*
 * 사용자 정의 컨트롤에서 beforeDelete 이벤트 발생 시 호출.
 * 삭제버튼 클릭전 호출 이벤트(행 삭제전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComGridBtn3BeforeDelete3(e){

    var comGridBtn3 = e.control;

    var bCheckVal = true;
    var sEndDate  = app.lookup("cmnDaterangePicker1").endDate;

    var nIdx = util.Grid.getIndex(app, "grdCaseTrprList");

    var sDdlnYm      = util.Grid.getCellValue(app, "grdCaseTrprList", "DDLN_YM"      , nIdx);
    var sDdlnCrtrYmd = util.Grid.getCellValue(app, "grdCaseTrprList", "DDLN_CRTR_YMD", nIdx);
    var sCaseTrmnYmd = util.Grid.getCellValue(app, "grdCaseTrprList", "CASE_TRMN_YMD", nIdx);

    var sRowType     = util.Grid.getRowState(app, "grdCaseTrprList", nIdx);

    if(!ValueUtil.isNull(sCaseTrmnYmd)) {
        if(sRowType != cpr.data.tabledata.RowState.INSERTED) {
            util.Msg.alert(app, "선택 대상자의 사례가 종결되어 삭제가 불가능합니다.");
            return false;
        }
    } else {
        if(!ValueUtil.isNull(sEndDate)) {
            if(!ValueUtil.isNull(sDdlnCrtrYmd)) {
                //1.마감기준일자 vs 당일 비교
                if(sDdlnCrtrYmd > vsToday) {
                    if(sEndDate.substring(0,6) < sDdlnYm) {
                        bCheckVal = false;
                    }
                } else {
                    if(sEndDate.substring(0,6) <= sDdlnYm) {
                        bCheckVal = false;
                    }
                }

                if(util.Grid.getRowState(app, "grdCaseTrprList", nIdx) != cpr.data.tabledata.RowState.INSERTED) {
                    if(!bCheckVal) {
                        util.Msg.alert(app, "선택 대상자의 월마감이 완료되어 삭제가 불가능합니다.");
                        return false;
                    }
                }
            }
        }
    }
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){

    var btnClose = e.control;

    /** @type cpr.controls.MDIFolder */
    var mdiCn = app.getRootAppInstance().lookup("mdiCn");
    var appId = app.id;
    if(appId.indexOf("$") > -1) {
        appId = appId.substring(0, appId.lastIndexOf("$"));
    }

    var vcFindItem = mdiCn.findItemWithAppID(appId);
    mdiCn.close(vcFindItem);
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb2Clear(e){
    
    var sipb2 = e.control;

    var nIdx  = util.Grid.getIndex(app, "grdCaseTrprList");
    var objDs = app.lookup("grdCaseTrprList").dataSet;
    for(var i=0; i<objDs.getColumnNames().length; i++) {
        objDs.setValue(nIdx, objDs.getColumnNames()[i], "");
    }

    var orgResrceNo = app.lookup("dsDetailInfo").getValue(0, "ORG_RESRCE_NO");
    var resrceNo    = app.lookup("dsDetailInfo").getValue(0, "RESRCE_NO");

    if(orgResrceNo != resrceNo) {
        objDs.setValue(nIdx, "SRVC_PVSN_NO", "");      //서비스제공번호
    } else {
        objDs.setValue(nIdx, "SRVC_PVSN_NO", sPvsnNo); //서비스제공번호
    }

    objDs.setValue(nIdx, "RESRCE_NO", sResrceNo);      //자원번호
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb1Click(e){
    var sipb1 = e.control;
    
    var dsDetailInfo = app.lookup("dsDetailInfo");

    if(0 < dsDetailInfo.getRowCount()){
        var voInitValue = {"BIZ_YR" : vsToday.substring(0,4)};

        if(msCrudType != "READ") {

            //자원조회
            util.Dialog.open(app, "app/itgcm/bizcmmns/popup/srvcExcnBizListPop", "서비스실행사업분류 검색", 1500, 700, function(e){

                //콜백함수
                var dialog      = e.control;
                var voReturnVal = dialog.returnValue;

                if(!ValueUtil.isNull(voReturnVal)){

                    dsDetailInfo.setValue(0, "SRVC_EXCN_BIZ_NO", voReturnVal["SRVC_EXCN_BIZ_NO"]); //서비스실행사업번호
                    dsDetailInfo.setValue(0, "SRVC_EXCN_BIZ_NM", voReturnVal["SRVC_EXCN_BIZ_NM"]); //서비스실행사업명

                    caseTrprList(voReturnVal["SRVC_EXCN_BIZ_NO"]);

                    util.Control.redraw(app, "grpSrvcGrPvsnInfo");
                }
            }, voInitValue);    
        }
    }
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

            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BIZ_YR"                  , voReturnVal["BIZ_YR"]);                   // 사업연도
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BIZ_CL_SE_CD"            , voReturnVal["BIZ_CL_SE_CD"]);             // 사업분류구분코드
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "EXCN_SRVC_BIZ_CL_NO"     , voReturnVal["EXCN_SRVC_BIZ_CL_NO"]);      // 실행서비스사업분류번호
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "SRVC_BIZ_NM"             , voReturnVal["SRVC_BIZ_NM"]);              // 실행서비스사업분류명
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "EXCN_SRVC_DETAIA_BIZ_NO" , voReturnVal["EXCN_SRVC_DETAIA_BIZ_NO"]);  // 실행서비스세부사업번호
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "EXCN_SRVC_DETAIA_BIZ_NM" , voReturnVal["EXCN_SRVC_DETAIA_BIZ_NM"]);  // 실행서비스세부사업명
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BIZ_BGNG_YMD"            , voReturnVal["BIZ_BGNG_YMD"]);             // 사업연도
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BIZ_END_YMD"             , voReturnVal["BIZ_END_YMD"]);              // 사업분류구분코드
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "BGT_EXCN_AMT"            , voReturnVal["BGT_EXCN_AMT"]);             // 실행서비스사업분류번호
            util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "DEL_YN"                  , voReturnVal["DEL_YN"]);                   // 삭제여부
            if(!ValueUtil.isNull(app.lookup("dsDetailInfo").getValue(0, "RESRCE_NO"))){
                util.DataSet.setValue(app, "dsExcnSrvcBizClList", selIdx, "RESRCE_NO"           , app.lookup("dsDetailInfo").getValue(0, "RESRCE_NO")); // 자원번호
            }
            util.Control.redraw(app, "grdExcnSrvcBizClList");
        }        
    }, voInitValue);
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb2Click(e){
    var sipb2 = e.control;
    
    var nIdx     = util.Grid.getIndex(app, "grdCaseTrprList");
    var rowState = util.DataSet.getRowStateString(app, "dsCaseTrprList", nIdx);
    if(rowState == "I") {

        //사례대상자조회(단위업무구분코드(UNT_TASKWK_SE_CD)가 접속자와 동일하고, 사례진행상태구분코드(CASE_PRGRS_STTS_SE_CD)가 '01'or'02'인 사례대상자를 조회
        util.Dialog.open(app, "app/itgcm/bizcmmns/popup/caseTrprInfoInqPop", "사례대상자정보 조회", 1200, 600, function(e) {

            var dsCaseTrprList = app.lookup("dsCaseTrprList");

            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;

            if (!ValueUtil.isNull(voReturnVal)) {
                for(var i=0; i<voReturnVal.length; i++) {
                    for(var j=0; j<dsCaseTrprList.getRowCount(); j++) {
                        var sCaseMngNo    = dsCaseTrprList.getValue(j, "CASE_MNG_NO");
                        var sCaseMngOdrno = dsCaseTrprList.getValue(j, "CASE_MNG_ODRNO");

                        if(sCaseMngNo    == voReturnVal[i]["CASE_MNG_NO"] &&
                           sCaseMngOdrno == voReturnVal[i]["CASE_MNG_ODRNO"]) {
                            util.Msg.alert(app, "해당 사례대상자가 존재합니다.\n다시 선택해주십시요.");
                            return;
                        }
                    }

                    var cnt = -1;
                    if(i == 0) {
                        cnt = nIdx;
                    } else {
                        app.lookup("dsCaseTrprList").addRow();
                        var cnt = util.Grid.getRowCount(app, "grdCaseTrprList")-1;
                    }
                    
                    app.lookup("dsCaseTrprList").setValue(cnt, "RESRCE_NO"                 , sResrceNo);                               //자원번호
                    app.lookup("dsCaseTrprList").setValue(cnt, "TRPR_NM"                   , voReturnVal[i]["TRPR_NM"]);               //성명
                    app.lookup("dsCaseTrprList").setValue(cnt, "TRPR_BRTH_YMD"             , voReturnVal[i]["TRPR_BRTH_YMD"]);         //생년월일
                    app.lookup("dsCaseTrprList").setValue(cnt, "SXDC_SE_CD"                , voReturnVal[i]["SXDC_SE_CD"]);            //성별
                    app.lookup("dsCaseTrprList").setValue(cnt, "TRPR_INFO_NO"              , voReturnVal[i]["TRPR_INFO_NO"]);          //대상자번호
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_MNG_NO"               , voReturnVal[i]["CASE_MNG_NO"]);           //사례관리번호
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_MNG_ODRNO"            , voReturnVal[i]["CASE_MNG_ODRNO"]);        //사례관리차수
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_BGNG_YMD"             , voReturnVal[i]["CASE_BGNG_YMD"]);         //사례시작일자
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_TRMN_YMD"             , voReturnVal[i]["CASE_TRMN_YMD"]);         //사례종결일자
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_PIC_NO"               , voReturnVal[i]["CASE_PIC_NO"]);           //사례담당자번호
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_PIC_NM"               , voReturnVal[i]["CASE_PIC_NM"]);           //사례담당자명
                    app.lookup("dsCaseTrprList").setValue(cnt, "PIC_INST_NO"               , voReturnVal[i]["PIC_INST_NO"]);           //담당자기관번호
                    app.lookup("dsCaseTrprList").setValue(cnt, "PIC_INST_NM"               , voReturnVal[i]["PIC_INST_NM"]);           //담당자기관명
                    app.lookup("dsCaseTrprList").setValue(cnt, "ACBG_SE_CD"                , voReturnVal[i]["ACBG_SE_CD"]);            //학력구분
                    app.lookup("dsCaseTrprList").setValue(cnt, "GRDTN_STTS_SE_CD"          , voReturnVal[i]["GRDTN_STTS_SE_CD"]);      //졸업상태구분
                    app.lookup("dsCaseTrprList").setValue(cnt, "DDLN_CRTR_YMD"             , voReturnVal[i]["DDLN_CRTR_YMD"]);         //마감기준년월
                    app.lookup("dsCaseTrprList").setValue(cnt, "INST_NO"                   , voReturnVal[i]["INST_NO"]);               //기관번호
                    app.lookup("dsCaseTrprList").setValue(cnt, "UNT_TASKWK_SE_CD"          , voReturnVal[i]["UNT_TASKWK_SE_CD"]);      //단위업무구분코드
                    app.lookup("dsCaseTrprList").setValue(cnt, "DDLN_YM"                   , voReturnVal[i]["DDLN_YM"]);               //마감년월
                    app.lookup("dsCaseTrprList").setValue(cnt, "DDLN_YN"                   , voReturnVal[i]["DDLN_YN"]);               //마감여부
                    app.lookup("dsCaseTrprList").setValue(cnt, "DDLN_APLCN_CRTR_SE_CD"     , voReturnVal[i]["DDLN_APLCN_CRTR_SE_CD"]); //마감적용기준구분코드
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_MNG_NO_ODRNO"     , (voReturnVal[i]["CASE_MNG_NO"] + voReturnVal[i]["CASE_MNG_NO"])); 
                    
                    
                    app.lookup("dsCaseTrprList").setValue(cnt, "CASE_PRGRS_STTS_TYPE_SE_CD", "01");                                    //사례진행상태유형구분코드(01:사례관리)
                }

                util.Control.redraw(app, "grpCaseTrprList");

                util.Grid.selectRow(app, "grdCaseTrprList", 0, false);
            }
        }, {'TARGET_INST':'TARGET_INST', 'TRMN_YN':'N'});
    }    
}
