/************************************************
 * @파일명 : linkOutsdList.js
 * @프로그램명 :  
 * @작성자 : Song.Young.Il
 * @작성일자: 2022. 7. 6. 오전 9:48:05
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var menuValue;
var vsFormat      = app.getAppProperty("format");
var vsToday       = moment().subtract(0, "months").format("YYYYMMDD");      // 오늘일자(YYYYMMDD)

var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");   

var inqButton     = util.Auth.getUserInfo(app, "INQ_BUTTON_USE_YN");        //조회버튼사용여부
var dtlInqButton  = util.Auth.getUserInfo(app, "DTL_INQ_BUTTON_USE_YN");    //상세버튼사용여부
var regButton     = util.Auth.getUserInfo(app, "REG_BUTTON_USE_YN");        //등록버튼사용여부
var mdfcnButton   = util.Auth.getUserInfo(app, "MDFCN_BUTTON_USE_YN");      //수정버튼사용여부
var delButton     = util.Auth.getUserInfo(app, "DEL_BUTTON_USE_YN");        //삭제버튼사용여부
var mngButton     = util.Auth.getUserInfo(app, "MNG_BUTTON_USE_YN");        //관리버튼사용여부
 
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
	});
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
    util.Dialog.open(app, "appId", "appTitle" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(!ValueUtil.isNull(returnValue)){
            
        }
                
    }, initValue);   
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
   
	menuValue = app.getAppProperty("PARA_CN");
	
	var dmSearch = app.lookup("dmSearch").setValue("LINK_TYPE_CD", menuValue);
    app.lookup("dmSearch").setValue("RQST_BGNG_YMD", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    app.lookup("dmSearch").setValue("RQST_END_YMD", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    app.lookup("dmSearch").setValue("UNT_TASKWK_SE_CD", untTaskwk);
    util.Control.redraw(app, "grpSearch");
    
    // 2023-02-21 권한에 따른 버튼 visible 처리
    if(regButton != "Y"){ // 등록 권한 없음
        app.lookup("btnDscsnOutrc2").visible = false;
    }
    
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
		    //if (!!menuValue) {
    	    if (menuValue == "04" || menuValue == "05" || menuValue == "06" ) {
               // 04,05,06 이면 변경 불가하게
               app.lookup("cmb1").readOnly = true;
               app.lookup("cmb1").value = menuValue;
               if(menuValue == "05"){
                   app.lookup("dmSearch").setValue("PIC_YN", "Y");
               } else {
                   app.lookup("dmSearch").setValue("PIC_YN", "");
               }
            } else {
               app.lookup("cmb1").readOnly = false;
               app.lookup("cmb1").selectItem(0);
               app.lookup("dmSearch").setValue("PIC_YN", "");
            }
		    // 조회 버튼 클릭
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
		}
	});
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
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
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
}

/*
 * "대상자정보등록" 버튼(btnDscsnUneart)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDscsnUneartClick(e){
    var btnDscsnUneart = e.control;
    var detailUrl     = "app/itgcm/casemng/uneart/trprInqInsert";
    var detailTitle   = "대상자 등록";
    
    util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "CREATE"
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE"
            });
        }
    });
}

/*
 * "연계의뢰요청등록" 버튼(btnDscsnOutrc)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDscsnOutrcClick(e){
    var detailUrl     = "app/itgcm/linkmng/outsd/linkOutsdTrprRqstInsert";
    var detailTitle   = "연계 대상자 의뢰등록";
    
    util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "CREATE"
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE"
            });
        }
    });
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    // 2023-02-21 권한에 따른 이벤트 처리
    if(dtlInqButton != "Y"){ // 상세보기 권한 없음
        util.Msg.alert(app, "상세보기 권한이 없습니다.");
        return;
    }
    var grdList = e.control;
    
    var vnRowData     = grdList.getSelectedRow().getRowData();
    var detailUrl     = "app/itgcm/linkmng/outsd/linkTrprRqst";
    var detailTitle   = "연계대상자 의뢰 상세";
    
    util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type" : "READ",
                    "data": vnRowData,
                    "param" : menuValue,
                    "mdfcnButton" : mdfcnButton,
                    "delButton" : delButton,
                    "rtnVal" : function(mParam){
                    }
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type" : "READ",
                "data": vnRowData,
                "param" : menuValue,
                "mdfcnButton" : mdfcnButton,
                "delButton" : delButton,
                "rtnVal" : function(mParam){
                }
            });
        }
        
        pcEmb.initValue = vnRowData;
        
        if (pcEmb.focusable) {
            var vsAppId = pcEmb.app.id;
            cpr.core.App.load(vsAppId, function(loadedApp) {
                if (loadedApp) {
                    pcEmb.getEmbeddedAppInstance().close();
                    pcEmb.app = loadedApp;
                }
            });
        }  
    });
}

/*
 * "연계서비스의뢰등록" 버튼(btnDscsnOutrc2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDscsnOutrc2Click(e){
    var btnDscsnOutrc2 = e.control;
     var detailUrl     = "app/itgcm/linkmng/outsd/linkOutsdSrvcRqstInsert";
    var detailTitle   = "연계 서비스 의뢰등록";
    util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "CREATE"
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE"
            });
        }
    });
}

/*
 * "대상자의뢰등록" 버튼(btnDscsnOutrc2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDscsnOutrc2Click2(e){
    var btnDscsnOutrc2 = e.control;
    
    var detailUrl     = "app/itgcm/linkmng/outsd/linkTrprRqst";
    var detailTitle   = "연계대상자의뢰등록";
    var dmSearch = app.lookup("dmSearch");
    util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "CREATE",
                    "param" : menuValue,
                    "mdfcnButton" : "Y",
                    "delButton" : "Y"
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE",
                "param" : menuValue,
                "mdfcnButton" : "Y",
                "delButton" : "Y"
            });
        }
    });
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb4Click2(e){
    var sipb4 = e.control;
    // @TODO 대상자명조회팝업 서치인풋 삭제
    var appid = "app/itgcm/bizcmmns/popup/trprInfoInqPop";
    var headerTitle = "대상자정보 조회";
    var width       = 1280;
    var height      = 600;
    var voInitValue = "";
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            var brthSxdc = voReturnVal["TRPR_BRTH_YMD"] + "(" + (voReturnVal["SXDC_SE_CD"] == "F" ? "여" : "남")+")";
            
            var dmSearch = app.lookup("dmSearch");
            dmSearch.setValue("RQST_TRPR_INFO_NM", voReturnVal["TRPR_NM"]);
            dmSearch.setValue("RQST_TRPR_INFO_NO", voReturnVal["TRPR_INFO_NO"]);
            
            app.lookup("grpSearch").redraw();
        }
    });    
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb4Clear(e){
    var sipb4 = e.control;
    
        var dmSearch = app.lookup("dmSearch");
        dmSearch.setValue("RQST_TRPR_INFO_NM", "");
        dmSearch.setValue("RQST_TRPR_INFO_NO", "");
        
        app.lookup("grpSearch").redraw();
}


/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipb1Search(e){
    var sipb1 = e.control;
    var comSearchInput3 = e.control;
    
    var appid       = "app/itgcms/syscmmn/popup/WorkerSingle";
    var headerTitle = "의뢰 담당자 조회";
    var width       = 1200;
    var height      = 760;
    var voInitValue = "";  
    var dmSearch = app.lookup("dmSearch");
    var voInitValue = "";
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            console.log("FLNM", voReturnVal.getValue("FLNM"));
            
            console.log("INST_NM", voReturnVal.getValue("INST_NM"))
            console.log("MEMBER_NO", voReturnVal.getValue("MEMBER_NO"));
            console.log("USER_ID", voReturnVal.getValue("USER_ID"));
//            dmSrvcPvsnRqst.setValue("RQST_INST_NM", voReturnVal.getValue("INST_NM"));
//            dmSrvcPvsnRqst.setValue("RQST_INST_NO", voReturnVal.getValue("INST_NO"));
            dmSearch.setValue("CLINT_NM", voReturnVal.getValue("FLNM"));
            dmSearch.setValue("CLINT_NO", voReturnVal.getValue("MEMBER_NO"));
            // util.Control.setValue(app, "comSearchInput3", voReturnVal.getValue("FLNM"));   
            
        }
        util.Control.redraw(app, "grpSearch");
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e){
    //var comBtnSearch1 = e.control;
    var dmSearch = app.lookup("dmSearch");
    
    if (! util.validate(app, "cmb1"))  return false;      // 연계유형구분코드    
    
    if(""==dmSearch.getValue("RQST_TRPR_INFO_NM")) {
        dmSearch.setValue("RQST_TRPR_INFO_NO", "");
    }
    if(""==dmSearch.getValue("CLINT_NM")) {
        dmSearch.setValue("CLINT_NO", "");
    }
    if(""==dmSearch.getValue("RQST_INST_NM")) {
        dmSearch.setValue("RQST_INST_NO", "");
    }
    if(""==dmSearch.getValue("RCPT_INST_NM")) {
        dmSearch.setValue("RCPT_INST_NO", "");
    }
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){
    var comBtnSearch1 = e.control;
    var dmSearch = app.lookup("dmSearch");
    if(!menuValue){
        dmSearch.setValue("LINK_TYPE_CD", "");
        dmSearch.setValue("LINK_TYPE_NM", "");
    }
    app.lookup("dmSearch").setValue("RQST_BGNG_YMD", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    app.lookup("dmSearch").setValue("RQST_END_YMD", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);    
    dmSearch.setValue("RQST_TRPR_INFO_NO", "");
    dmSearch.setValue("RQST_TRPR_INFO_NM", "");
    dmSearch.setValue("CLINT_NO", "");
    dmSearch.setValue("CLINT_NM", "");
    dmSearch.setValue("RQST_INST_NO", "");
    dmSearch.setValue("RQST_INST_NM", "");
    dmSearch.setValue("RCPT_INST_NO", "");
    dmSearch.setValue("RCPT_INST_NM", "");
    dmSearch.setValue("HPE_SRVC_YN", "");
    dmSearch.setValue("RCPT_SE_CD", "");
    dmSearch.setValue("RCPT_SE_NM", "");
    app.lookup("grpSearch").redraw();
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb2Click(e){
    var sipb2 = e.control;
    var sipb2 = e.control;
    
    var appid       = "app/itgcms/syscmmn/popup/OrganizationView";
    var headerTitle = "의뢰 기관 조회";
    var width       = 940;
    var height      = 760;
    var voInitValue = "";  
    
    var voInitValue = "";
    var dmSearch = app.lookup("dmSearch");
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        console.log("dialog", dialog);
        
        if (!ValueUtil.isNull(voReturnVal)) {
            // alert(voReturnVal["INST_NM"]);
            console.log("voReturnVal 의뢰기관조회", voReturnVal);
            // util.Control.setValue(app, "comSearchInput6", voReturnVal.getValue("INST_NM"));
             //단위시스템
            dmSearch.setValue("RQST_INST_NO", voReturnVal.getValue("INST_NO")); 
            dmSearch.setValue("RQST_INST_NM", voReturnVal.getValue("INST_NM")); 
//            dmSearch.setValue("RCPT_UNT_TASKWK_SE_CD", voReturnVal.getValue("UNIT_CODE")); 
//            dmSearch.setValue("RCPT_UNT_TASKWK_SE_NM", voReturnVal.getValue("UNIT_NM")); 
            
        }
        util.Control.redraw(app, "grpSearch");
    });
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb3Click(e){
    var sipb3 = e.control;
    var appid       = "app/itgcms/syscmmn/popup/OrganizationView";
    var headerTitle = "의뢰 기관 조회";
    var width       = 940;
    var height      = 760;
    var voInitValue = "";  
    
    var voInitValue = "";
    var dmSearch = app.lookup("dmSearch");
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        console.log("dialog", dialog);
        
        if (!ValueUtil.isNull(voReturnVal)) {
            // alert(voReturnVal["INST_NM"]);
            console.log("voReturnVal 의뢰기관조회", voReturnVal);
            // util.Control.setValue(app, "comSearchInput6", voReturnVal.getValue("INST_NM"));
             //단위시스템
            dmSearch.setValue("RQST_INST_NO", voReturnVal.getValue("INST_NO")); 
            dmSearch.setValue("RQST_INST_NM", voReturnVal.getValue("INST_NM")); 
//            dmSearch.setValue("RCPT_UNT_TASKWK_SE_CD", voReturnVal.getValue("UNIT_CODE")); 
//            dmSearch.setValue("RCPT_UNT_TASKWK_SE_NM", voReturnVal.getValue("UNIT_NM")); 
            
        }
        util.Control.redraw(app, "grpSearch");
    });
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb4Click(e){
    var sipb4 = e.control;
    
    var com_RCPT_PIC_NM = e.control;
    
    var appid = "app/itgcm/bizcmmns/popup/trprInfoInqPop";
    var headerTitle = "대상자정보 조회";
    var width = 1200;
    var height = 760;
    var voInitValue = "";
    
    var voInitValue = "";
    var dmSearch = app.lookup("dmSearch");
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            console.log("voReturnVal", voReturnVal);           
            //util.Control.setValue(app, "com_TRPR_NM", voReturnVal["TRPR_NM"]);
//            voReturnVal.copyToDataMap(dmTrprInq);
            var brthSxdc = voReturnVal["TRPR_BRTH_YMD"] + "(" + (voReturnVal["SXDC_SE_CD"] == "F" ? "여" : "남")+")";
            
            dmSearch.setValue("RQST_TRPR_INFO_NM", voReturnVal["TRPR_NM"]);
            dmSearch.setValue("RQST_TRPR_INFO_NO", voReturnVal["TRPR_INFO_NO"]);
            
            console.log("dataMap", dmSearch);
            
            app.lookup("grpSearch").redraw();
        }
        util.Control.redraw(app, "grpData");
    });
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb1Click(e){
    var sipb1 = e.control;
    
    var comSearchInput3 = e.control;
    
    var appid       = "app/itgcms/syscmmn/popup/WorkerSingle";
    var headerTitle = "의뢰 담당자 조회";
    var width       = 1200;
    var height      = 760;
    var voInitValue = "";  
    var dmSearch = app.lookup("dmSearch");
    var voInitValue = "";
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            console.log("FLNM", voReturnVal.getValue("FLNM"));
            
            console.log("INST_NM", voReturnVal.getValue("INST_NM"))
            console.log("MEMBER_NO", voReturnVal.getValue("MEMBER_NO"));
            console.log("USER_ID", voReturnVal.getValue("USER_ID"));
//            dmSrvcPvsnRqst.setValue("RQST_INST_NM", voReturnVal.getValue("INST_NM"));
//            dmSrvcPvsnRqst.setValue("RQST_INST_NO", voReturnVal.getValue("INST_NO"));
            dmSearch.setValue("CLINT_NM", voReturnVal.getValue("FLNM"));
            dmSearch.setValue("CLINT_NO", voReturnVal.getValue("MEMBER_NO"));
            // util.Control.setValue(app, "comSearchInput3", voReturnVal.getValue("FLNM"));   
            
        }
        util.Control.redraw(app, "grpSearch");
    });
}

// 인풋 박스의 키보드 up 이벤트에 대하여
function onIpb1Keyup(e){
    if (e.keyCode == 13) {
        onComBtnSearch1Search();  // 리스트 목록 가져오는 함수 호출
    }
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    doList();
}

