/************************************************
 * @파일명 : mettingPop.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 2. 8. 오후 3:08:32
 * @수정로그 : 
 * [일자, 수정자] 내용 
 - 수정 : 2022. 8. 08. Lee.Seung.Yeon 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var vsFormat    = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat);                         // 오늘일자
var vsToday     = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
var vsSysMonth  = moment(vdTodayDate).format("YYYYMM");              // 당월

//=================================================================================
// [Function]
//================================================================================= 	


////=================================================================================
//// [Control Event Function]
////=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");

    if(voInitValue){
        var voDsMap = app.lookup("dmSearch");
        voDsMap.setValue("TRPR_INFO_NO", voInitValue.TRPR_INFO_NO); // 대상자정보번호

        util.DataSet.clear(app, "dsTrprInfoList");
        util.DataSet.clear(app, "dsEtcInfoList");
        util.DataSet.clear(app, "dsYngbgsSpclaSprtList");
        util.DataSet.clear(app, "dsDscsnUneartHstrList");
        util.DataSet.clear(app, "dsCaseMngHstrList");
        util.DataSet.clear(app, "dsSrvcPvsnHstrList");
        util.DataSet.clear(app, "dsAsisSysHstrList");

        util.Submit.send(app, "subList", function(pbSuccess){

            if(pbSuccess){

                //조회 결과 데이터 셋 Sorting 처리
                if(app.lookup("dsDscsnUneartHstrList").getRowCount() > 0) {
                    app.lookup("dsDscsnUneartHstrList").setSort("DSCSN_YMD desc");
                }
                if(app.lookup("dsCaseMngHstrList").getRowCount() > 0) {
                    app.lookup("dsCaseMngHstrList").setSort("CASE_MNG_TRMN_YMD desc, CASE_MNG_BGNG_YMD desc");
                }
                if(app.lookup("dsSrvcPvsnHstrList").getRowCount() > 0) {
                    app.lookup("dsSrvcPvsnHstrList").setSort("SRVC_END_YMD desc, SRVC_BGNG_YMD desc");
                }
                
                console.log(app.lookup("dsEtcInfoList").getRowDataRanged());

                util.Grid.selectRow(app, "grd4", 0);

                app.lookup("grp10").redraw();
                app.lookup("grpData").redraw();
            }
        });
    }
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnClose = e.control;
    
    app.close();
}

/*
 * "청소년특별지원" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    
    var btn2 = e.control;
    
    var detailUrl   = "app/itgcm/pop/itgcm_sc_pop_010";
    var detailTitle = "청소년 특별지원";

    var sendValue = {"objDs" : app.lookup("dsYngbgsSpclaSprtList")};

    util.Dialog.open(app, detailUrl, detailTitle, 540, 380, function() {}, sendValue);
}

/*
 * "가족구성정보" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){

    var btn3 = e.control;

    var detailUrl   = "app/itgcm/pop/itgcm_sc_pop_011";
    var detailTitle = "가족구성정보";

    var sendValue = {"TRPR_INFO_NO" : app.lookup("dsTrprInfoList").getValue(0, "TRPR_INFO_NO")};

    util.Dialog.open(app, detailUrl, detailTitle, 540, 380, function() {}, sendValue);
    
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrd4SelectionChange(e){

    var grd4 = e.control;
    
    var nIdx       = util.Grid.getIndex(app, "grd4");
    var taskwkSeCd = util.Grid.getCellValue(app, "grd4", "TASKWK_SE_CD", nIdx);
//    console.log("단위업무구분 : " + taskwkSeCd);
    
    var arrVisible    = [false, false, false, false, false, false, false];
    var arrVisibleU03 = [false, false, false, false, false, false, true];
    var arrVisibleU04 = [true , true , false, false, false, false, false];
    var arrVisibleU07 = [false, false, true , false, false, false, false];
    var arrVisibleU08 = [false, false, false, true , false, false, false];
    var arrVisibleU09 = [false, false, false, false, true , false, false];
    var arrVisibleU10 = [false, false, false, false, true , true , false];

    if(taskwkSeCd == "U03") {
        arrVisible = arrVisibleU03;
    } else if(taskwkSeCd == "U04") {
        arrVisible = arrVisibleU04;
    } else if(taskwkSeCd == "U07") {
        arrVisible = arrVisibleU07;
    } else if(taskwkSeCd == "U08") {
        arrVisible = arrVisibleU08;
    } else if(taskwkSeCd == "U09") {
        arrVisible = arrVisibleU09;
    } else if(taskwkSeCd == "U10") {
        arrVisible = arrVisibleU10;
    }

    var grpFormLot = app.lookup("grp16").getLayout();
    arrVisible.forEach(function(bFlag, idx) {
        grpFormLot.setRowVisible(idx, bFlag);
    });
}
