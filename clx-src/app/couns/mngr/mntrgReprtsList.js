/************************************************
 * @파일명 : mntrgReprtsList.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 7. 6. 오전 9:57:05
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
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

    var dmSearch = app.lookup("dmSearch");
    
    dmSearch.setValue("WRTR_NM", app.lookup("ipbCnsltntNm").value);             // 담당자(작성자명)
    //dmSearch.setValue("WRTR_ID", app.lookup("ipbCnsltntNm").value);             // 담당자(작성자아이디)
     
    console.log("시작일자 000  ::::::::::: " + dmSearch.getValue("START_DT"));
    console.log("종료일자 000  ::::::::::: " + dmSearch.getValue("END_DT"));
    console.log("담당자    000  ::::::::::: " + dmSearch.getValue("WRTR_NM"));
       
    //조회 서브미션 호출
    util.Submit.send(app, "subMntrngReprtsList", function(pbSuccess){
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
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 */
function selectMdiItem(pnItemId) {
    
    var vcFloatBtn1 = app.lookup("grpFltBtns"); 
    
    console.log("pnItemId  ::::::::::: " + pnItemId);
    
    if(pnItemId == 1){
        vcFloatBtn1.visible = true;
        util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
        
        doList("save");
    } else if (pnItemId == 3){
        vcFloatBtn1.visible = false;
        util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
        
        var vcEmbDtl = app.lookup("embapp1");
        var vnRowIdx = util.Grid.getIndex(app, "grdList");
        
        console.log("작성자아이디    000  ::::::::::: " + app.lookup("dsMntrngReprtsList").getValue(vnRowIdx, "WRTR_ID"));
        
        vcEmbDtl.ready(function() {
            
            var voInfo = {
                WRTR_ID: app.lookup("dsMntrngReprtsList").getValue(vnRowIdx, "WRTR_ID") // 작성자아이디
                ,MNTRNG_NO : app.lookup("dsMntrngReprtsList").getValue(vnRowIdx, "MNTRNG_NO")
                ,CRT_YMD : app.lookup("dsMntrngReprtsList").getValue(vnRowIdx, "CRT_YMD")
            }
            vcEmbDtl.callAppMethod("setMasterDataUpdate", voInfo);
        });
        
    } else if (pnItemId == 2) {
        
        vcFloatBtn1.visible = false;
        util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
        
        var vcEmbDtl = app.lookup("embApp");
        var vnRowIdx = util.Grid.getIndex(app, "grdList");
        
        console.log("작성자아이디    000  ::::::::::: " + app.lookup("dsMntrngReprtsList").getValue(vnRowIdx, "WRTR_ID"));
        
        vcEmbDtl.ready(function() {
            
            var voInfo = {
                WRTR_ID: app.lookup("dsMntrngReprtsList").getValue(vnRowIdx, "WRTR_ID") // 작성자아이디
                ,MNTRNG_NO : app.lookup("dsMntrngReprtsList").getValue(vnRowIdx, "MNTRNG_NO")
                ,CRT_YMD : app.lookup("dsMntrngReprtsList").getValue(vnRowIdx, "CRT_YMD")
            }
            vcEmbDtl.callAppMethod("setMasterData", voInfo);
        });
        
//        setMasterData
    }
    
        
}
exports.selectMdiItem = selectMdiItem;

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
//function onGrdListCellClick(e){
//    var grdList = e.control;
//    
//    var vcEmbDtl = app.lookup("embApp");
//    var vnRowIdx = util.Grid.getIndex(app, "grdList");
//    
//    console.log("작성자아이디    000  ::::::::::: " + app.lookup("dsMntrngReprtsList").getValue(vnRowIdx, "WRTR_ID"));
//    
//    vcEmbDtl.ready(function() {
//        
//        var voInfo = {
//            WRTR_ID: app.lookup("dsMntrngReprtsList").getValue(vnRowIdx, "WRTR_ID") // 작성자아이디
//            ,MNTRNG_NO : app.lookup("dsMntrngReprtsList").getValue(vnRowIdx, "MNTRNG_NO")
//            ,CRT_YMD : app.lookup("dsMntrngReprtsList").getValue(vnRowIdx, "CRT_YMD")
//        }
//        vcEmbDtl.callAppMethod("setMasterData", voInfo);
//    });
//    
//    selectMdiItem(2)
//}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    
    var vcEmbDtl = app.lookup("embApp");
    var vnRowIdx = util.Grid.getIndex(app, "grdList");
    
    console.log("작성자아이디    000  ::::::::::: " + app.lookup("dsMntrngReprtsList").getValue(vnRowIdx, "WRTR_ID"));
    
    vcEmbDtl.ready(function() {
        
        var voInfo = {
            WRTR_ID: app.lookup("dsMntrngReprtsList").getValue(vnRowIdx, "WRTR_ID") // 작성자아이디
            ,MNTRNG_NO : app.lookup("dsMntrngReprtsList").getValue(vnRowIdx, "MNTRNG_NO")
            ,CRT_YMD : app.lookup("dsMntrngReprtsList").getValue(vnRowIdx, "CRT_YMD")
        }
        vcEmbDtl.callAppMethod("setMasterData", voInfo);
    });
    
    selectMdiItem(2)
}

/*
 * "보고서 등록" 버튼(btnSave2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSave2Click(e){
    var btnSave2 = e.control;
    
    var userGroupAuthrt = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");
    
    if (userGroupAuthrt != 340) {
        
        util.Dialog.open(app, "app/couns/mngr/mntrgReprtsInsert", "모니터링 보고서 등록", 500, 250, function(){
            
            doList("save");
                
        });
        
    } else {
        
        util.Msg.alert(app, "관리자 계정으로 접속해주세요.", null, null, "안내");
        
    }
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 * 조회버튼
 */
function onComBtnSearch1Search(e){
    var comBtnSearch1 = e.control;
    
    if ( ValueUtil.isNull(app.lookup("cmnDaterangePicker1").startDate) ) {
         util.Msg.alert(app, "등록일자를 시작일을 입력해주십시요.");
         return false;
    }
    
    if ( ValueUtil.isNull(app.lookup("cmnDaterangePicker1").endDate ) ) {
         util.Msg.alert(app, "등록일자 종료일 입력해주십시요.");
         return false;
    }
    
    app.lookup("dmPage").setValue("pageNo", 1);
    
    doList("search");
    
}
 
/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){
    var comBtnSearch1 = e.control;
    
    util.DataMap.reset(app, "dmSearch");
    app.lookup('cmnDaterangePicker1').startDate = moment().format('YYYY0101');
    app.lookup('cmnDaterangePicker1').endDate   = moment().format('YYYYMMDD');
    util.Control.redraw(app, "grpSearch");
    doList();
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    
    app.lookup('cmnDaterangePicker1').startDate = moment().format('YYYY0101');  // 시작일자  
    app.lookup('cmnDaterangePicker1').endDate   = moment().format('YYYYMMDD');  // 종료일자
    
    doList();
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndexPagechange(e){
    var comPageIndex = e.control;
     
    doList();  
}
