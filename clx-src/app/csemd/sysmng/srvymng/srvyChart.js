/************************************************
 * @파일명 : srvyChart.js
 * @프로그램명 :  
 * @작성자 : Lee.Seoung.Jae
 * @작성일자: 2022. 10. 26. 오전 9:22:12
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
function doList(qustnbKndSeCd) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            var beffatwrtr = 0;
            var aftfctwrtr = 0;
            var dsChart1 = app.lookup("dsChart1");
            var dsChart2 = app.lookup("dsChart2");
            var dsChart3 = app.lookup("dsChart3");
            
            dsChart2.clearData();
            dsChart3.clearData();
            
            //넘어온 데이터 값 trim 처리
            for (var i = 0; i < dsChart1.getRowCount(); i++) {
                dsChart1.setValue(i, "QUSTNB_GRDNG_RELM_ESNTAL_NM", dsChart1.getValue(i, "QUSTNB_GRDNG_RELM_ESNTAL_NM").trim());
            }
            if (qustnbKndSeCd == '020' ||qustnbKndSeCd == '021' || qustnbKndSeCd == '022' || qustnbKndSeCd == '023' || qustnbKndSeCd == '024' ||
                qustnbKndSeCd == '025' || qustnbKndSeCd == '026' || qustnbKndSeCd == '027') {
                
                var grp1Layout = app.lookup("grp1").getLayout();
                grp1Layout.setRowVisible(0, false);
                grp1Layout.setRowVisible(1, true);
                app.lookup("grp1").setLayout(grp1Layout);
                
                //차트2, 3에 들어갈 평균값을 구하기 위한 변수
                var befTot1 = 0;
                var aftTot1 = 0;
                var befTot2 = 0;
                var aftTot2 = 0;
                
                dsChart1.copyToDataSet(dsChart2, "ROW_NUM > 1 && ROW_NUM <= 6");
                dsChart1.copyToDataSet(dsChart3, "6 < ROW_NUM && ROW_NUM");
                
                dsChart2.forEachOfUnfilteredRows(function(dataRow){
                	befTot1 += dataRow.getValue("BEFFAT_SCORE_AVG")*1;
                	aftTot1 += dataRow.getValue("AFTFCT_SCORE_AVG")*1;
                });
                dsChart2.insertRowData(0, false, {
                    QUSTNB_GRDNG_RELM_ESNTAL_NM: '평균',
                    BEFFAT_SCORE_AVG: (befTot1/dsChart2.getRowCount()) ? Math.ceil((befTot1/dsChart2.getRowCount())*100)/100 : null,
                    AFTFCT_SCORE_AVG: (aftTot1/dsChart2.getRowCount()) ? Math.ceil((aftTot1/dsChart2.getRowCount())*100)/100 : null,
                    ROW_NUM:1
                });
                
                dsChart3.forEachOfUnfilteredRows(function(dataRow){
                	befTot2 += dataRow.getValue("BEFFAT_SCORE_AVG")*1;
                	aftTot2 += dataRow.getValue("AFTFCT_SCORE_AVG")*1;
                });
                dsChart3.insertRowData(0, false, {
                    QUSTNB_GRDNG_RELM_ESNTAL_NM: '평균',
                    BEFFAT_SCORE_AVG: (befTot2/dsChart3.getRowCount()) ? Math.ceil((befTot2/dsChart3.getRowCount())*100)/100 : null,
                    AFTFCT_SCORE_AVG: (aftTot2/dsChart3.getRowCount()) ? Math.ceil((aftTot2/dsChart3.getRowCount())*100)/100 : null,
                    ROW_NUM:1
                });
                
                app.lookup("cmnChartBar4").dataSet = dsChart2;
                app.lookup("cmnChartBar4").categoryColNm = "QUSTNB_GRDNG_RELM_ESNTAL_NM";
                app.lookup("cmnChartBar4").valueColNms = "BEFFAT_SCORE_AVG,AFTFCT_SCORE_AVG";
                app.lookup("cmnChartBar4").pushData();
                app.lookup("cmnChartBar4").redraw();
                
                app.lookup("cmnChartBar5").dataSet = dsChart3;
                app.lookup("cmnChartBar5").categoryColNm = "QUSTNB_GRDNG_RELM_ESNTAL_NM";
                app.lookup("cmnChartBar5").valueColNms = "BEFFAT_SCORE_AVG,AFTFCT_SCORE_AVG";
                app.lookup("cmnChartBar5").pushData();
                app.lookup("cmnChartBar5").redraw();
                
            } else {
                var grp1Layout = app.lookup("grp1").getLayout();
                grp1Layout.setRowVisible(0, true);
                grp1Layout.setRowVisible(1, false);
                app.lookup("grp1").setLayout(grp1Layout);
                
                //사전/사후 작성자 수 셋팅
                if (app.lookup("subList").getMetadata("BEFFAT_WRTR_COUNT")) {
                    beffatwrtr = app.lookup("subList").getMetadata("BEFFAT_WRTR_COUNT");
                }
                if (app.lookup("subList").getMetadata("AFTFCT_WRTR_COUNT")) {
                    aftfctwrtr = app.lookup("subList").getMetadata("AFTFCT_WRTR_COUNT");
                }
                app.lookup("opt7").value = '사전작성자 : ' + beffatwrtr + '명 / ' + "사후작성자 : " + aftfctwrtr + '명';
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                
                app.lookup("cmnChartBar1").dataSet = dsChart1;
                app.lookup("cmnChartBar1").categoryColNm = "QUSTNB_GRDNG_RELM_ESNTAL_NM";
                app.lookup("cmnChartBar1").valueColNms = "BEFFAT_SCORE_AVG,AFTFCT_SCORE_AVG";
                app.lookup("cmnChartBar1").pushData();
                app.lookup("cmnChartBar1").redraw();
            }
            
            util.Control.redraw(app, "grpData");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            var cmb5 = app.lookup("cmb5");
            
            if (cmb5.getItemCount() != 1)
                cmb5.addItem(new cpr.controls.Item("전체", ""));
            
            onBtnResetClick(e);
        }
    });
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList(app.lookup("cmb3").value);
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    util.DataMap.reset(app, "dmSearch");
    
    var cmbBizYr = app.lookup("cmb1");
    if (cmbBizYr.getItemByValue(moment().year())) cmbBizYr.selectItemByValue(moment().year()); // 사업연도
    if (app.lookup("cmb5").getItemCount() == 2){
        app.lookup("cmb5").selectItem(1); // 기관명
    }else{
        app.lookup("cmb5").selectItem(0);
    }
    if (app.lookup("cmb2").getItemCount() == 2){
        app.lookup("cmb2").selectItem(1); // 과정명
    }
    
    app.lookup("cmnDaterangePicker1").startDate = moment().subtract(3, 'months').format('YYYYMMDD');
    
    util.Control.redraw(app, "grpSearch");
    
    app.lookup("cmb1").focus();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    
    var cmb2 = app.lookup("cmb2");
    
    if (cmb2.getItemCount() == 2) cmb2.selectItem(1);
    else cmb2.selectItem(0);
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb5SelectionChange(e) {
    
    var cmb2 = app.lookup("cmb2");
    
    if (cmb2.getItemCount() == 2) cmb2.selectItem(1);
    else cmb2.selectItem(0);
    
}