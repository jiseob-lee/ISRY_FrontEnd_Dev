/************************************************
 * @파일명 : drmgs_errinfolist.js
 * @프로그램명 :  
 * @작성자 : Kim.Myeong.Hee
 * @작성일자: 2022. 5. 17. 오후 2:22:26
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - 디자인 : Kim.Myeong.Hee
 * - 수정 : 2022. 6. 20. Cha.Yoon.Hee
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var oEnfsnNo  = null;   // 종사자번호
var oIndexSn  = null;   // 색인일련번호
var util = createCommonUtil();
var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                          // 오늘일자
var vsToday       = vdTodayDate.substring(0,4) + vdTodayDate.substring(5,7) + vdTodayDate.substring(8,10); // 오늘일자(YYYYM
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

	console.log("doList 시작 ::::::::::::::: ");
    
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

///**
// * 데이터 저장
// */
//function doSave(){
//	
//	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//	if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
//	
//	// 그리드 내 컬럼 유효성 체크
//	if (!util.validate(app, "grdId")) return false;
//	
//	// 저장 서브미션 호출
//	util.Submit.send(app, "subSave", function(pbSuccess){
//		if(pbSuccess){
//			doList("save");
//		}
//	});
//}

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
	
    console.log("오류정보 리스트 시작 ::::::::::::::: ");
    
    //년,월,일 잘라서 가져오기(숫자만)
    var voDsMap = app.lookup("dmSearch");
    voDsMap.setValue( "START_DATE" , DateUtil.addDate(vsToday, -30));
    voDsMap.setValue( "END_DATE"   , vsToday);
    util.Control.redraw(app, "grpSearch");
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess){
            console.log("특별관리 리스트 조회성공 ::::::::::::::: ");
            
            doList();
        }
    });
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
//	if (util.Grid.isModified(app, "grdId", "CRM")) {
//		return false;
//	}
	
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
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    var voDsMap = app.lookup("dmSearch");
    voDsMap.clear();
    voDsMap.setValue( "START_DATE" , DateUtil.addDate(vsToday, -30));
    voDsMap.setValue( "END_DATE"   , vsToday);
    util.Control.redraw(app, "grpSearch");
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd1RowDblclick(e){
    var btn1 = e.control;

    console.log("상세버튼 시작 ::::::::::::::: ");
            
    var objGrd    = app.lookup("grd1");
    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    
    oEnfsnNo  = vnRowData.ENFSN_NO;  // 종사자번호
    oIndexSn  = vnRowData.INDEX_SN;  // 색인일련번호
    
    arr.push(vnRowData);
    var initValue = {
         sEnfsnNo     : oEnfsnNo
       , sIndexSn     : oIndexSn
       , selectData   : arr
    }
    
     util.Dialog.open(app, "app/drmgs/design/drmgs_errinfolist_doc", "오류정보 상세조회", 940, 572, function(e){
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        var dialog = e.control;
    
        var returnValue = dialog.returnValue;
    
        if(returnValue != null){
            //팝업 반환값에 대한 콜백처리
            if(returnValue.complete == "Y"){
                doList("save");
            }
        }
    }, initValue); 
    
}
