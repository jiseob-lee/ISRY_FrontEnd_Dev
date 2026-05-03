/************************************************
 * @파일명 : monthDdlnList.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 10. 16. 오전 10:01:55
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util           = createCommonUtil();
var vsFormat       = app.getAppProperty("format");
var vdTodayDate    = moment().format(vsFormat); // 오늘일자
var vsToday        = moment().subtract(0, "months").format("YYYYMMDD");     // 오늘일자(YYYYMMDD)
var vsMonth        = moment().subtract(0, "months").format("YYYYMM");       // 이번달(YYYYMM)
var vsCurrentYear  = moment().subtract(0, "months").format("YYYY");         // 올해연도(YYYY)
var vsCurrentMonth = moment().subtract(0, "months").format("MM");           // 올해월(MM)
var vsCurrentDay   = moment().subtract(0, "months").format("DD");           // 오늘일자(DD)

var userId         = util.Auth.getUserInfo(app, "USER_ID");                 // 사용자ID
var userNm         = util.Auth.getUserInfo(app, "USER_NM");                 // 사용자명
//var enfsnNo        = util.Auth.getUserInfo(app, "ENFSN_NO");                 // 종사자 번호
var instNm         = util.Auth.getUserInfo(app, "INST_NM");                  // 기관명
var instNo         = util.Auth.getUserInfo(app, "INST_NO");                  // 기관 번호
var instTypeSeCd   = util.Auth.getUserInfo(app, "INST_TYPE_SE_CD");          // 기관 유형
//var sWrdTelNo     = util.Auth.getUserInfo(app, "WRD_TELNO").replace("-", "").replace("-", "");

var userContacts   = util.Auth.getUserInfo(app, "AGENCY_CONTACTS"); // 권한목록
var untTaskwkSeCd  = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD"); // 단위업무                 // 현재 접속한 종사자의 단위업무구분
var untTaskwk      = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 좌측 콤보박스 단위업무구분
var msCrudType     = "READ";

var inqButton      = util.Auth.getUserInfo(app, "INQ_BUTTON_USE_YN");        //조회버튼사용여부
var dtlInqButton   = util.Auth.getUserInfo(app, "DTL_INQ_BUTTON_USE_YN");    //상세버튼사용여부
var regButton      = util.Auth.getUserInfo(app, "REG_BUTTON_USE_YN");        //등록버튼사용여부
var mdfcnButton    = util.Auth.getUserInfo(app, "MDFCN_BUTTON_USE_YN");      //수정버튼사용여부
var delButton      = util.Auth.getUserInfo(app, "DEL_BUTTON_USE_YN");        //삭제버튼사용여부
var mngButton      = util.Auth.getUserInfo(app, "MNG_BUTTON_USE_YN");        //관리버튼사용여부
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
			if(psStatus == "save"){
				//갱신된 데이터가 조회되었습니다.
				util.Msg.notify(app, "INF-M005");
			}else{
				//조회되었습니다.
				util.Msg.notify(app, "INF-M001");
			}
		}
		fn_setDtlCrud("READ");
	});
}

/**
 * 데이터 저장
 */
function doSave(){
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
	    
		if(pbSuccess){
		    
		    
		    // 저장후 저장데이터 조회
//		    app.lookup("dmSearch").setValue("REG_YMD"             , vsToday);
//		    app.lookup("dmSearch").setValue("RGTR_NO"             , enfsnNo);
//		    app.lookup("dmSearch").setValue("REG_INST_NO"         , instNo);
		    app.lookup("dmSearch").setValue("UNT_TASKWK_SE_CD"    , untTaskwk);
		    
			doList("save");
			
		    var dupInstNm = app.lookup("subSave").getMetadata("MSG");
            
            var psTitle = "월마감 저장";
            if(dupInstNm != "" && dupInstNm != null){
                var psMsgId = dupInstNm + "은 이미 기관의 마감월이 등록 되어있습니다.\n해당기관을 제외한 수정,신규 등록 기관은 처리되었습니다.";
                util.Msg.alert(app, psMsgId, null, function(){}, psTitle);
                
            }else{
                var psMsgId = "입력하신 월마감 정보가 저장 되었습니다.";
                util.Msg.alert(app, psMsgId, null, function(){}, psTitle);            
            }
		}else{
            util.Msg.alert(app, "INF-M000", "월마감정보가 저장 되지 않았습니다.", null, "월마감 저장");   		    
		}
	});
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
    
    doList();
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function fn_setDtlCrud(psType) {
    
//    fn_callCommCd(); // 공통코드 조회

    var voDataSet = app.lookup("dsSEC330");
    var grdList   = app.lookup("grdMonthDdlnList");
    
    if (psType == "READ") {
        
        msCrudType = "READ";
        
        util.Control.setReadOnly(app, true, ["grdMonthDdlnList"]);
        util.Control.setVisible(app, false, ["btnSave", "btnDelete", "btnRestore"]); // 저장, 삭제, 취소
        util.Control.setVisible(app, true , ["btnUpdate"]); 
    } else {
        if (psType == "CREATE") {
            
            msCrudType = "CREATE";
            
            util.Control.setReadOnly(app, true, ["grdMonthDdlnList"]);
            util.Control.setVisible(app, true , ["btnSave"]); // 저장, 목록, 닫기
            util.Control.setVisible(app, false, ["btnUpdate", "btnDelete", "btnRestore"]); // 수정, 삭제, 취소
        } else if (psType == "UPDATE") {
            
            msCrudType = "UPDATE";
            
            util.Control.setReadOnly(app, false , ["grdMonthDdlnList"]);             
            util.Control.setVisible(app, true , ["btnSave", "btnRestore"]); // 저장, 취소
            util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]); // 수정, 삭제
        }
    }
    
    console.log("regButton = ", regButton);
    console.log("mdfcnButton = ", mdfcnButton);
    // 2023-02-21 권한에 따른 버튼 visible 처리
    if(regButton != "Y"){ // 등록 권한 없음
        util.Control.setVisible(app, false , ["btnAdd2", "btnSave"]);
        app.lookup("comBtnGrid").visibleNewButton = false;
        app.lookup("comBtnGrid").visibleDeleteButton = false;
    }
    if(mdfcnButton == "N"){ // 수정 권한 없음
        app.lookup("btnUpdate").visible = false;
    }
    
    util.Control.redraw(app, "grpData");
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
   
    app.lookup("comGridTitle1").rowCount = 0;
    app.lookup("comGridTitle1").redraw();
    
    app.lookup("dmSearch").reset();
    
    app.lookup("dmSearch").setValue("UNT_TASKWK_SE_CD", untTaskwk);                 /* 접속한 종사자 dataMap 단위업무구분*/
    app.lookup("dmSearch").setValue("DDLN_YEAR"       , vsCurrentYear);             /* 마감연도*/ 
//    app.lookup("dmSearch").setValue("RGTR_NO"         , enfsnNo);                   /* 등록자번호*/        
    
    util.Control.redraw(app, "grpSearch");
    
    app.lookup("dsSEC330").clear();
    util.Control.redraw(app, "grpData");
}

/**
 * 공통코드 조회
 */
function fn_callCommCd() {
    
    app.lookup("dmSearch").setValue("UNT_TASKWK_SE_CD"      , untTaskwk);           /* 접속한 종사자 dataMap 단위업무구분*/
    app.lookup("dmSearch").setValue("DDLN_YEAR"             , vsCurrentYear);       /* 마감연도*/    
//    app.lookup("dmSearch").setValue("RGTR_NO"               , enfsnNo);             /* 등록자번호*/    
    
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
        util.Control.redraw(app, "grpSearch");
        util.Control.redraw(app, "grpData");
        }
        
        
        util.Submit.send(app, "subUntTaskwkInstList", function(){});
    });
    
    app.lookup("grpSearch").redraw();  
}

/**
 * 기간조회
 */
function fn_monthDdlnPrd(){

//    util.Submit.send(app, "subMonthDdlnPrd", function(pbSuccess) {
//        var rowData = app.lookup("dmMonthDdlnChk").getDatas();
//        console.log(rowData);
//    });    
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    // 2023-02-21 권한에 따른 버튼 visible 처리
    if(regButton != "Y"){ // 등록 권한 없음
        util.Control.setVisible(app, false , ["btnAdd2", "btnSave"]);
        app.lookup("comBtnGrid").visibleNewButton = false;
        app.lookup("comBtnGrid").visibleDeleteButton = false;
    }
    if(mdfcnButton == "N"){ // 수정 권한 없음
        app.lookup("btnUpdate").visible = false;
    }
    fn_monthDdlnPrd();      // 기간조회
    fn_callCommCd();        // 공통코드조회
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear(e){
    var comBtnSearch = e.control;
    
    onBtnResetClick();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearchSearch(e){
    var comBtnSearch = e.control;
    
    onBtnSearchSearch();
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb1Click(e){
    var sipb1 = e.control;
    
    var appid       = "app/itgcms/syscmmn/popup/OrganizationView";
    var headerTitle = "기관 검색";
    var width       = 960;
    var height      = 600;
    
    var voInitValue = { "LINK_UNT_TASKWK_SE_CD": untTaskwk };
                        
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            
            // 기관팝업에서 선택한 기관정보의 
//            app.lookup("dmSearch").setValue("RGTR_NO"     , voReturnVal.getValue("PIC_ENFSN_NO"));     /* 등록자번호*/
//            app.lookup("dmSearch").setValue("RGTR_NM"     , voReturnVal.getValue("PIC_NM_ENCPT"));     /* 등록자명*/
            app.lookup("dmSearch").setValue("INST_NO"     , voReturnVal.getValue("INST_NO"));          /* 기관번호*/
            app.lookup("dmSearch").setValue("INST_NM"     , voReturnVal.getValue("INST_NM"));          /* 기관명*/
            
            util.Control.redraw(app, "grpSearch");
        }
    }, voInitValue);     
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb1Clear(e){
    var sipb1 = e.control;

    // 기관팝업에서 선택한 기관정보의 
//    app.lookup("dmSearch").setValue("RGTR_NO"     , null);     /* 등록자번호*/
//    app.lookup("dmSearch").setValue("RGTR_NM"     , null);     /* 등록자명*/
    app.lookup("dmSearch").setValue("INST_NO"     , null);       /* 기관번호*/
    app.lookup("dmSearch").setValue("INST_NM"     , null);       /* 기관명*/
    
    util.Control.redraw(app, "grpSearch");    
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGridInsert(e){
    var comBtnGrid = e.control;
    
    /* 2022-12-19 1. 각 단위업무별로 마감기준값의 기본 세팅
    ==> 월마감 추가 클릭하거나 일괄마감일 생성으로 기관정보를 가져올시 마감적용기준의 기본값을 세팅해주세요
    ==> DDLN_APLCN_CRTR_SE_CD의 추가값에 기본세팅해야 하는 단위업무구분코드를 등록해놨습니다.*/
    var ddlnCd = "";    
    var voDdlnCode = app.lookup("dsDDLN_APLCN_CRTR_SE_CD");
    for(var idx = 0; idx < voDdlnCode.getRowCount(); idx++){
        var rowData = voDdlnCode.getRowData(idx);
        
        var addVal = rowData.ADDTNG_MNG_VALUE1;
           if (addVal != "" && addVal != null){
//               console.log(addVal);
               if(addVal.indexOf(untTaskwk) > -1){
                   ddlnCd = rowData.CMMNS_CD_VALUE;
                   break;
               }
           } 
    }
    
    var voDataSet  = app.lookup("dsSEC330");
    var rowIndex = voDataSet.getRowStatedIndices(cpr.data.tabledata.RowState.INSERTED);
    
    for(var idx = 0; idx < rowIndex.length; idx++){
        
//        console.log(moment().month(11).format("YYYYMMDD"));
        var beforeMonth = moment().subtract("1", "month").format("YYYYMM");
        
                                                        /* @TODO 전월로 셋팅해야함 당월 아님*/
        voDataSet.setValue(rowIndex[idx], "DDLN_YM"             , beforeMonth);           /* 당월*/
        voDataSet.setValue(rowIndex[idx], "DDLN_APLCN_CRTR_SE_CD" , ddlnCd);           /* 해당단위마감월일*/
        voDataSet.setValue(rowIndex[idx], "REG_INST_NO"         , instNo);            /* 등록기관번호*/
        voDataSet.setValue(rowIndex[idx], "REG_INST_NM"         , instNm);            /* 등록기관명*/
//        voDataSet.setValue(rowIndex[idx], "RGTR_NO"             , enfsnNo);           /* 등록자번호(종사자번호)*/
        voDataSet.setValue(rowIndex[idx], "RGTR_NM"             , userNm);             /* 등록자명(종사자명)*/
        voDataSet.setValue(rowIndex[idx], "REG_YMD"             , vsToday);           /* 등록일자(이번달)*/
        voDataSet.setValue(rowIndex[idx], "DDLN_YN"             , "Y");               /* 마감여부*/  
        voDataSet.setValue(rowIndex[idx], "UNT_TASKWK_SE_CD"    , untTaskwk);         /* 단위업무구분코드*/              
    }
    
    fn_setDtlCrud("UPDATE");
    
    app.lookup("grdMonthDdlnList").redraw();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_INST_NMSelectionChange(e){
    var cmb_INST_NM = e.control;
    
    var newSelect = e.newSelection;
    var newVal    = newSelect[0].value;
    var newLal    = newSelect[0].label;
    
    var rowIndex = app.lookup("grdMonthDdlnList").getSelectedRowIndex();
    
    // 1. 기관번호 INST_NO
    app.lookup("dsSEC330").setValue(rowIndex, "INST_NO", newVal);
    app.lookup("dsSEC330").setValue(rowIndex, "INST_NM", newLal);
}

/*
 * "일괄마감일생성" 버튼(btnAdd2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd2Click(e){
    var btnAdd2 = e.control;

    var psTitle = "일괄마감일 생성";
    var psMsgId = "이전마감적용기준값으로 적용되며,\n생성 후 저장 버튼을 클릭하셔야 합니다. 진행하시겠습니까?";
    
    util.Msg.confirm(app, psMsgId, null, function(){
        getMonthDdltList();
    }, function(){
        util.Msg.alert(app, "일괄마감생성이 취소되었습니다.", null, function(){
            
        }, "일괄마감생성");
    }, psTitle);
    
    /* 2022-12-19 1. 각 단위업무별로 마감기준값의 기본 세팅
    ==> 월마감 추가 클릭하거나 일괄마감일 생성으로 기관정보를 가져올시 마감적용기준의 기본값을 세팅해주세요
    ==> DDLN_APLCN_CRTR_SE_CD의 추가값에 기본세팅해야 하는 단위업무구분코드를 등록해놨습니다.*/
    var ddlnCd = "";    
    var voDdlnCode = app.lookup("dsDDLN_APLCN_CRTR_SE_CD");
    for(var idx = 0; idx < voDdlnCode.getRowCount(); idx++){
        var rowData = voDdlnCode.getRowData(idx);
        
        var addVal = rowData.ADDTNG_MNG_VALUE1;
           if (addVal != "" && addVal != null){
//               console.log(addVal);
               if(addVal.indexOf(untTaskwk) > -1){
                   ddlnCd = rowData.CMMNS_CD_VALUE;
                   break;
               }
           } 
    }    

    function getMonthDdltList() {    
        
        var voDataSet = app.lookup("dsSEC330");  
        voDataSet.clear();
        
        var beforeMonth = moment().subtract("1", "month").format("YYYYMM");        
        app.lookup("grdMonthDdlnList").redraw();
        
        /* 일별마감일생성 : 전월 마감데이터를 가져오며 마감년월일은 당월 셋팅, 적용기준구분코드는 전월 기준 셋팅*/
        util.Submit.send(app, "subBfeList", function(pbSuccess) {
            if (pbSuccess) {
                
                var iVoRowCnt = app.lookup("dsSEC330").getRowCount();
                
                if (iVoRowCnt > 0){
                    voDataSet.getRowDataRanged().forEach(function(item, rowIndex){
                        var voDataSet = app.lookup("dsSEC330");
                        
                        voDataSet.setValue(rowIndex, "DDLN_YM", beforeMonth);               /* 전월마감데이터 중 마감년월일 당월전 마감만 가능*/
                        
//                        var sDdlnAplcnCrtrSeCd = voDataSet.getValue(rowIndex, "DDLN_APLCN_CRTR_SE_CD");
//                        if (sDdlnAplcnCrtrSeCd == ""){
//                            voDataSet.setValue(rowIndex, "DDLN_APLCN_CRTR_SE_CD"         , "15");            /* 마감적용기준구분코드*/
//                        }
                        voDataSet.setValue(rowIndex, "DDLN_APLCN_CRTR_SE_CD"         , ddlnCd);            /* 마감적용기준구분코드*/
                        
                        voDataSet.setValue(rowIndex, "REG_INST_NO"         , instNo);            /* 등록기관번호*/
                        voDataSet.setValue(rowIndex, "REG_INST_NM"         , instNm);            /* 등록기관명*/
//                        voDataSet.setValue(rowIndex, "RGTR_NO"             , enfsnNo);           /* 등록자번호(종사자번호)*/
                        voDataSet.setValue(rowIndex, "RGTR_NM"             , userNm);            /* 등록자명(종사자명)*/
                        voDataSet.setValue(rowIndex, "REG_YMD"             , vsToday);           /* 등록일자(이번달)*/
                        voDataSet.setValue(rowIndex, "DDLN_YN"             , "Y");               /* 마감여부*/
                        voDataSet.setValue(rowIndex, "UNT_TASKWK_SE_CD"    , untTaskwk);         /* 단위업무구분코드*/
                        
                       fn_setDtlCrud("UPDATE");
                       
                    });
                }else{
                    var psTitle = "월마감 정보";
                    var psMsgId = "전월 마감정보가 없습니다.\n월마감정보를 등록 바랍니다.";
                    util.Msg.alert(app, psMsgId, null, function(){
                        
                    }, psTitle);
                }
            }
        });
    }        
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e){
    var btnRevise = e.control;
    
    fn_setDtlCrud("UPDATE");
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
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
    
    // 기관체크
    var voDataSet  = app.lookup("dsSEC330");
    var grdList    = app.lookup("grdMonthDdlnList");
    var grdRowCnt  = grdList.rowCount;
    
    if (grdRowCnt <= 0){
        util.Msg.alert(app, "저장할 데이터가 없습니다.", null, function(){
        }, "월마감관리 저장");
        return false;
    }
    
//    var boInstNm   = true;
//    var rowIdx     = 0;
//    for(var idx = 0; idx < grdRowCnt; idx++){
//        
//        var sInstNm = voDataSet.getValue(idx, "INST_NO"); /* 기관번호*/
//        if (sInstNm == ""){
//            
//            rowIdx   = idx;
//            boInstNm = false;
//            break;
//        }
//    }
//    if (false == boInstNm){
//        var psTitle = "월마감관리 기관명";
//        var psMsgId = "기관명이 선택되지 않았습니다.\n기관명을 선택 후 저장 바랍니다.";
//        util.Msg.alert(app, psMsgId, null, function(){
//                util.Grid.selectRow(app, "grdMonthDdlnList", rowIdx);                 
//        }, psTitle);
//        return false;
//    }
    
    // 마감연월, 기관 확인
    if (false == monthDdlnRowChk()) return false;
        
    // 마감일자 확인
//    if (false == monthDdlnDateChk()) return false;

    // 월마감 유효성 체크
    if (!util.validate(app, "grdMonthDdlnList", "필수체크")) return false;     // 월마감 필수체크

    save_monthDdln();
}

/**
 * 월마감 저장 confirm
 */
function save_monthDdln(){
    
    var psTitle = "월마감 저장";
    var psMsgId = "월마감을 저장 하시겠습니까?";
    util.Msg.confirm(app, psMsgId, null, function(){

        doSave();   /* 월마감저장*/
    }, function(){
        util.Msg.alert(app, "월마감 저장이 취소 되었습니다.", null, function(){
            
        }, "월마감 저장");
    }, psTitle);    
}

/**
 *  동일 마감연월 기관 체크
 */
function monthDdlnRowChk(){
    
    var voDataSet       = app.lookup("dsSEC330");
    var voDataSetRowCnt = app.lookup("dsSEC330").getRowCount();
    var grdListCnt      = app.lookup("grdMonthDdlnList").getRowCount();
    
    if (grdListCnt <= 0) return false;

    var sDdlnYm     = "";
    var sDdlnYmTemp = "";
    var sInstNo     = "";
    var sInstNotemp = "";
    var boInst      = true;    
    for (var idx = 0; idx < grdListCnt; idx++){
        
        var rowData = voDataSet.getRowData(idx);
        
            /* 첫번째 로우 담기*/
            sDdlnYm = rowData["DDLN_YM"]; 
            sInstNo = rowData["INST_NO"]; 
            
            if (idx > 0 && (sDdlnYmTemp == sDdlnYm) && (sInstNotemp == sInstNo)){
                
                util.Msg.alert(app, "동일년월/동일기관이 이미 입력되어있습니다.\n확인 후 저장바랍니다.", null, function(){
                    
                }, "월마감관리");
                boInst = false;
                break;
            }
            sDdlnYmTemp = rowData["DDLN_YM"];
            sInstNotemp = rowData["INST_NO"];            
    }
    console.log(boInst);
    return boInst;
}

/**
 *  마감월 여부 체크
 */
function monthDdlnDateChk(){

    var voDataSet       = app.lookup("dsSEC330");
    var voDataSetRowCnt = app.lookup("dsSEC330").getRowCount();
    var grdListCnt      = app.lookup("grdMonthDdlnList").getRowCount();
    var boYearDd        = true;
    
    // 마감연월 (당일기준 전전월은 수정불가)
    if (grdListCnt <= 0){
        var psTitle = "센터별마감목록 저장";
        var psMsgId = "저장할 목록이 없습니다.\n확인 후 다시 저장하시기 바랍니다.";
        
        util.Msg.alert(app, psMsgId, null, function(){
            util.Control.setFocus(app, "dti_DDLN_YEAR");
        }, psTitle);
        
    }else if (grdListCnt >= 1){
        for (var idx = 0; idx < grdListCnt; idx++){
            
            var sDdlnYm = voDataSet.getRowData(idx).DDLN_YM;  /* 마감년월*/
            var sYear   = sDdlnYm.substring(0, 4);            /* 마감년도*/      
            var sMonth  = sDdlnYm.substring(4, 6);            /* 마감월*/
            
            var iYear         = ValueUtil.fixNumber(sYear);
            var iCurrentYear  = ValueUtil.fixNumber(vsCurrentYear);
            var ichkYear      = iCurrentYear - iYear;       /* 현재연도 - 입력연도*/
            
            var iMonth        = ValueUtil.fixNumber(sMonth);
            var iCurrentMonth = ValueUtil.fixNumber(vsCurrentMonth);
            var ichkMonth     = iCurrentMonth - iMonth;     /* 현재월 - 입력월*/            
            
            var psTitle = "마감년월";
            var psMsgId = "두달 경과 마감월은 마감이 완료되어 수정 또는 저장이 불가합니다.\n마감년월을 확인바랍니다.";
            
            var psTitle1 = "마감년월";
            var psMsgId1 = "당월이후 마감이 선택되었습니다.\n당월이후 마감은 해당월에 마감바랍니다.";            
            
            /* 올해이전연도 선택*/
            if (ichkYear > 0){
                util.Msg.alert(app, psMsgId, null, function(){
                    util.Grid.selectRow(app, "grdMonthDdlnList", idx);  
                }, psTitle);
                boYearDd = false;
                break;
            /* 올해이후연도 선택*/
            }else if(ichkYear < 0){
                util.Msg.alert(app, psMsgId1, null, function(){
                    util.Grid.selectRow(app, "grdMonthDdlnList", idx);
                }, psTitle1);
                boYearDd = false;                
                break;
            /* 올해 전전달 선택(마감종료)*/      
            }else if(ichkYear == 0 && ichkMonth >= 2){
                util.Msg.alert(app, psMsgId, null, function(){
                    util.Grid.selectRow(app, "grdMonthDdlnList", idx);  
                }, psTitle);
                boYearDd = false;                
                break;                
            /* 올해 익월 선택(마감불가)*/
            }else if(ichkYear == 0 && ichkMonth < 0){
                util.Msg.alert(app, psMsgId1, null, function(){
                    util.Grid.selectRow(app, "grdMonthDdlnList", idx);
                }, psTitle1);
                boYearDd = false;                
                break;   
            }        
        }
    }
    return boYearDd;
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    app.lookup("grdMonthDdlnList").revertData();
    app.lookup("grdMonthDdlnList").redraw();
    
    fn_setDtlCrud("READ");
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    doList();
}
