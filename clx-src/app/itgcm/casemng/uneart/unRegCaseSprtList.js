/************************************************
 * @파일명 : unRegCaseSprtList.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2023. 1. 2. 오전 11:16:47
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무

var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);
var vsToday       = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10); // 오늘일자(YYYYMMDD)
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
		    console.log(app.lookup("dsList").getRowDataRanged());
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
 * 데이터 저장
 */
function doSave(){
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
	if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
	if (!util.validate(app, "grdId")) return false;
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
			doList("save");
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
	
    /*공통 서비스 호출 (공통코드)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
            var dmSearch = app.lookup("dmSearch");
            dmSearch.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);
            //년,월,일 잘라서 가져오기(숫자만)
            dmSearch.setValue("REG_BGNG_YMD"      , DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
            dmSearch.setValue("REG_END_YMD"       , DateUtil.getFewMonthAgoDate(1, 0)['endDate']); 
            
            app.lookup("cmbSvcLv2").setFilter("value == ''");
            app.lookup("cmbSvcLv3").setFilter("value == ''");
            app.lookup("cmbSvcLv4").setFilter("value == ''");
            
            util.Control.redraw(app, "grpSearch");

            doList();
        }
    });
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
    
    var dmPage = app.lookup("dmPage");
    dmPage.setValue("pageNo", 1);      

	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
	
	var dmSearch = app.lookup("dmSearch");
    
    dmSearch.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);
    //년,월,일 잘라서 가져오기(숫자만)
    dmSearch.setValue("REG_BGNG_YMD"      , DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    dmSearch.setValue("REG_END_YMD"       , DateUtil.getFewMonthAgoDate(1, 0)['endDate']); 
    
    app.lookup("cmbSvcLv2").setFilter("value == ''");
    app.lookup("cmbSvcLv3").setFilter("value == ''");
    app.lookup("cmbSvcLv4").setFilter("value == ''");    
    
    util.Control.redraw(app, "grpSearch");
}

function onCmbSvcLv1SelectionChange(e) {
    var cmbSvcLv1 = e.control;
    var vaNewSelt = e.newSelection;
    
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    
    var vcCmbSvcLv2 = app.lookup("cmbSvcLv2");
    var vcCmbSvcLv3 = app.lookup("cmbSvcLv3");
    var vcCmbSvcLv4 = app.lookup("cmbSvcLv4");
    
    /*
     * TODO 공통코드에 부모값 존재시 상위코드로 데이터를 분류합니다.
     * 현재는 공통코드에 부모값이 존재하지 않기때문에 substring으로 분할하여 사용합니다.
     * 
     * putValue api는 데이터 변경이후 후속 이벤트를 발생시키지 않습니다.
     * setValue로 데이터 변경시 selection-change 이벤트가 발생됩니다.
     * 
     * 콤보박스의 filter 조건은 스크립트는 아래와 같이 적용하며
     * propertie창의 filterExp 속성값으로도 적용가능합니다.
     * 상세 화면은 스크립트로 적용하지 않고 filterExp로 적용했으니 참고바랍니다.
     * 권장사항은 filterExp에서 적용하는 방식입니다.(load, selection-change 에서 각각 걸어줄 필요가 없음)
     */
    
    vcCmbSvcLv2.setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 2) =='" + vsNewVal + "'");
    
    // 대분류 변경시 하위 콤보 초기화
    vcCmbSvcLv2.putValue("");
    vcCmbSvcLv3.putValue("");
    vcCmbSvcLv4.putValue("");
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv2SelectionChange(e) {
    var cmbSvcLv2 = e.control;
    var vaNewSelt = e.newSelection;
    
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    var vcCmbSvcLv3 = app.lookup("cmbSvcLv3");
    var vcCmbSvcLv4 = app.lookup("cmbSvcLv4");
    
    vcCmbSvcLv3.setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 4) =='" + vsNewVal + "'");
    
    vcCmbSvcLv3.putValue("");
    vcCmbSvcLv4.putValue("");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbSvcLv3SelectionChange(e) {
    var cmbSvcLv3 = e.control;
    var vaNewSelt = e.newSelection;
    
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    var vcCmbSvcLv4 = app.lookup("cmbSvcLv4");
    
    vcCmbSvcLv4.setFilter("value == '' || getValue('CMMNS_CD_VALUE').substring(0, 6) =='" + vsNewVal + "'");
    
    vcCmbSvcLv4.putValue("");
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb2Click(e){
    var sipb2 = e.control;
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationView", "기관검색", 1200, 600, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            var dmSearch = app.lookup("dmSearch");
                dmSearch.setValue("PIC_INST_NO", voReturnVal.getValue("INST_NO")); //담당기관번호
                dmSearch.setValue("PIC_INST_NM", voReturnVal.getValue("INST_NM")); //담당기관명            
        }

        util.Control.redraw(app, "grpSearch");
    });
}

/*
 * "미등록사례 등록" 버튼(btnAdd2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd2Click(e){
    var btnAdd2 = e.control;
    /** 
     * @type cpr.controls.Button
     */
    var btnInsert = e.control;
    util.openMainMenu(app, "app/itgcm/casemng/uneart/unRegCaseSprtInsert", "미등록사례지원 등록", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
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
    var grdList = e.control;
    var vnRowData     = grdList.getSelectedRow().getRowData();
    var detailUrl     = "app/itgcm/casemng/uneart/unRegCaseSprtInsert";
    var detailTitle   = "미등록사례지원 상세";
    
    util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type" : "READ",
                    "data": vnRowData
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type" : "READ",
                "data": vnRowData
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
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    doList();
}
