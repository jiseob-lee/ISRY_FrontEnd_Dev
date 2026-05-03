/************************************************
 * @파일명 : eduMngList.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 6. 23. 오후 5:47:00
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
    dmSearch.setValue("EDU_TYPE_SE_CD", app.lookup("rdb1").value);  // 교육유형구분코드    
    dmSearch.setValue("EDU_YMD", app.lookup("cmb1").value);         // 교육일자
    
    console.log("교육유형구분코드 ::::: " + app.lookup("rdb1").value);
    console.log("교육일자 ::::: " + app.lookup("cmb1").value);
    
    //조회 서브미션 호출
    util.Submit.send(app, "subEduMngList", function(pbSuccess){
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
    
    if (pnItemId == 2) {
        app.lookup("grpFltBtns").visible = false;
//        app.lookup("embApp").getEmbeddedAppInstance().lookup("grpFltBtns").visible = true;
    } else {
        app.lookup("grpFltBtns").visible = true;
//        app.lookup("embApp").getEmbeddedAppInstance().lookup("grpFltBtns").visible = false;
    }
    
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
    
}
exports.selectMdiItem = selectMdiItem;

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
//function onGrdListCellClick(e) {
//    var grdList = e.control;
//    
//    var objGrd    = app.lookup("grdList");
//    var arr = [];
//    var vnRowData = objGrd.getSelectedRow().getRowData();
//    arr.push(vnRowData);
//    var oRow = objGrd.getSelectedRowIndex();    
//    var initValue = {
//        mode:"U"
//       , EDU_ESTBL_SN          : app.lookup("dsEduMngList").getValue(oRow, "EDU_ESTBL_SN")       
//    }
//
//    var EDU_ESTBL_SN = app.lookup("dsEduMngList").getValue(oRow, "EDU_ESTBL_SN");
//    
//    util.openMainMenu(app, "app/couns/mngr/consultantabltymng/eduMngDetail", "교육상세", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
//        pcEmb.ready(function() {
//            pcEmb.setAppProperties({
//                "type" : "READ",
//                "oSn" : EDU_ESTBL_SN,
//                "data" : vnRowData,
//            });
//        })
//    });
//
//    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/eduMngDetail", "교육상세", 940, 760, function(){
//        doList("save");            
//    }, initValue);
//    
//
//}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    
    var objGrd    = app.lookup("grdList");
    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    arr.push(vnRowData);
    var oRow = objGrd.getSelectedRowIndex();    
//    var initValue = {
//        mode:"U"
//       , EDU_ESTBL_SN          : app.lookup("dsEduMngList").getValue(oRow, "EDU_ESTBL_SN")       
//    }

    var EDU_ESTBL_SN = app.lookup("dsEduMngList").getValue(oRow, "EDU_ESTBL_SN");
    
    
    // 2023.08.23 추가 Start - Jeong.Won.Je 
    /** @type cpr.controls.MDIFolder */
    var mdi = app.getRootAppInstance().lookup("mdiCn");
    var findItem = mdi.findItemWithAppID("app/couns/mngr/consultantabltymng/eduMngDetail");
    console.log("findItem ::: " + findItem);
    
    if (findItem) {
        mdi.close(findItem);
    }
    // 2023.08.23 추가 End - Jeong.Won.Je
    
    util.openMainMenu(app, "app/couns/mngr/consultantabltymng/eduMngDetail", "교육상세", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type" : "READ",
                    //"oSn" : EDU_ESTBL_SN,
                    "data" : vnRowData,
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type" : "READ",
                //"oSn" : EDU_ESTBL_SN,
                "data" : vnRowData,
            });
        }
    });

//    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/eduMngDetail", "교육상세", 940, 760, function(){
//        doList("save");            
//    }, initValue);

}

/*
 * "교육 개설" 버튼(btnAdd2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 교육개설 버튼
 */
function onBtnAdd2Click(e) {
    var btnAdd2 = e.control;
    
    // 2023.08.23 추가 Start - Jeong.Won.Je 
    /** @type cpr.controls.MDIFolder */
    var mdi = app.getRootAppInstance().lookup("mdiCn");
    var findItem = mdi.findItemWithAppID("app/couns/mngr/consultantabltymng/eduMngDetail");
    console.log("findItem ::: " + findItem);
    
    if (findItem) {
        mdi.close(findItem);
    }
    // 2023.08.23 추가 End - Jeong.Won.Je
    
    util.openMainMenu(app, "app/couns/mngr/consultantabltymng/eduMngDetail", "교육개설", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type" : "CREATE",
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type" : "CREATE",
            });
        }
    });
    
//    selectMdiItem(2)
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    
    app.lookup("cmb1").value = moment().format('YYYY');    
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-5, "year").format('YYYY'),moment().add(-5, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-4, "year").format('YYYY'),moment().add(-4, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-3, "year").format('YYYY'),moment().add(-3, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-2, "year").format('YYYY'),moment().add(-2, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(-1, "year").format('YYYY'),moment().add(-1, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().format('YYYY'),moment().format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(1, "year").format('YYYY'),moment().add(1, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(2, "year").format('YYYY'),moment().add(2, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(3, "year").format('YYYY'),moment().add(3, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(4, "year").format('YYYY'),moment().add(4, "year").format('YYYY')));
    app.lookup("cmb1").addItem(new cpr.controls.Item(moment().add(5, "year").format('YYYY'),moment().add(5, "year").format('YYYY')));
    
    app.lookup("rdb1").value = "ALL" // 전체선택
    
    doList();
    
//    // 조회 서브미션 호출
//    util.Submit.send(app, "subOnload", function(pbSuccess){
//        if(pbSuccess){
//        }
//    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 * 조회버튼
 */
function onComBtnSearch1Search(e){
    
    var comBtnSearch1 = e.control;
    
    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdList", "CRM")) {
        return false;
    }
    
    // 조회조건 유효성 체크
    if(!util.validate(app, "grpSearch")) return false;
    
    doList()
    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){
    var comBtnSearch1 = e.control;
    
    util.DataMap.reset(app,  "dmSearch");
    util.Control.redraw(app, "grpSearch");
    util.DataSet.clear(app,  "dsEduMngList"); 
    app.lookup("dmSearch").setValue("EDU_YMD", moment().format("YYYY"));
    app.lookup("dmSearch").setValue("EDU_TYPE_SE_CD", "ALL");
    
}
